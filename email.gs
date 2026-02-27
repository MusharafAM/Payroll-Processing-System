function sendEmail(folderLink, excelFile) {
  const config = getConfig();
  const recipients = config.email.recipients;

  for (const recipient of recipients) {
    MailApp.sendEmail({
      to: recipient,
      subject: "Analysed Salary Details",
      htmlBody: `
      <!DOCTYPE html>
      <html lang="en">
      <body>
      <p>Hello Podur,</p>
      <p>Please check out the analysed salary documents here!</p>
      <br/>
      <a href="${folderLink}">Payslips</a>
      <br/>
      <a href="${excelFile}">Excel Documents</a>
      </body>
      </html>
      `
    })
  }
}
