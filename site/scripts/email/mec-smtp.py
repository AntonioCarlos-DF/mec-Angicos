"""Transporte SMTP do relay institucional. Entrada JSON por stdin; sem credenciais em argumentos."""
import base64
import hashlib
import json
import re
import smtplib
import ssl
import sys
from email import policy
from email.message import EmailMessage
from email.utils import formatdate, parseaddr


def diagnostic(value):
    text = value.decode('utf-8', errors='replace') if isinstance(value, bytes) else str(value)
    text = text.replace('\r', ' ').replace('\n', ' ')
    return re.sub(r'[^\s<>]+@[^\s<>]+', '[endereco]', text)[:400]


def recipient_error(exc):
    code, detail = next(iter(exc.recipients.values()), (0, b'No diagnostic returned'))
    return {'ok': False, 'kind': 'recipient_refused', 'code': code, 'message': diagnostic(detail)}


def message(data):
    msg = EmailMessage(policy=policy.SMTP)
    msg['From'] = data['from']
    msg['To'] = data['to']
    msg['Subject'] = data['subject']
    msg['Date'] = formatdate(usegmt=True)
    msg['Message-ID'] = '<angicos.' + hashlib.sha256(data['messageKey'].encode()).hexdigest() + '@' + data['messageDomain'] + '>'
    if data.get('replyTo'):
        msg['Reply-To'] = data['replyTo']
    msg.set_content(data['text'])
    msg.add_alternative(data['html'], subtype='html')
    html = msg.get_payload()[1]
    for item in data.get('attachments', []):
        maintype, subtype = item['content_type'].split('/', 1)
        html.add_related(base64.b64decode(item['content'], validate=True),
                         maintype=maintype, subtype=subtype,
                         cid='<' + item['content_id'] + '>',
                         filename=item['filename'], disposition='inline')
    return msg


def run(data):
    with smtplib.SMTP(data['host'], int(data['port']),
                      local_hostname=data['localHostname'], timeout=12) as smtp:
        smtp.ehlo_or_helo_if_needed()
        encrypted = False
        mode = data.get('tls', 'auto')
        if mode == 'required' or (mode == 'auto' and smtp.has_extn('starttls')):
            context = ssl.create_default_context()
            if data.get('caFile'):
                context.load_verify_locations(cafile=data['caFile'])
            smtp.starttls(context=context)
            smtp.ehlo()
            encrypted = True
        if data['mode'] == 'check':
            code, _ = smtp.noop()
            if code != 250:
                raise smtplib.SMTPResponseException(code, b'NOOP refused')
        else:
            msg = message(data)
            smtp.send_message(msg, from_addr=parseaddr(data['from'])[1], to_addrs=[data['to']])
        return {'ok': True, 'starttls': encrypted, 'mode': data['mode']}


if __name__ == '__main__':
    try:
        print(json.dumps(run(json.load(sys.stdin))))
    except ssl.SSLCertVerificationError as exc:
        print(json.dumps({'ok': False, 'kind': 'tls_certificate',
                          'code': exc.verify_code, 'message': exc.verify_message}))
        sys.exit(1)
    except smtplib.SMTPRecipientsRefused as exc:
        print(json.dumps(recipient_error(exc)))
        sys.exit(1)
    except smtplib.SMTPResponseException as exc:
        print(json.dumps({'ok': False, 'kind': 'smtp_refused', 'code': exc.smtp_code,
                          'message': diagnostic(exc.smtp_error)}))
        sys.exit(1)
    except (OSError, smtplib.SMTPException, ValueError, KeyError) as exc:
        # Não expõe destinatários, conteúdo da mensagem ou respostas privadas do relay.
        print(json.dumps({'ok': False, 'kind': type(exc).__name__}))
        sys.exit(1)
