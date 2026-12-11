// Make up a long random password and put the SAME value in Render as APPS_SCRIPT_SECRET.
const SECRET = 'CHANGE-ME-to-a-long-random-secret';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.secret !== SECRET) {
      return reply({ ok: false, error: 'wrong secret' });
    }
    if (!data.to || !data.subject || !data.text) {
      return reply({ ok: false, error: 'to, subject and text are required' });
    }

    const options = { name: data.fromName || 'Portfolio' };
    if (data.replyTo) {
      options.replyTo = data.replyTo;
    }

    MailApp.sendEmail(data.to, data.subject, data.text, options);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

// Select "testSend" and press Run once, to give permission and check it works.
function testSend() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(),
      'Portfolio email test', 'If you can read this, the Gmail script works.');
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
      .setMimeType(ContentService.MimeType.JSON);
}