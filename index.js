const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const sgMail = require("@sendgrid/mail");
const QRCode = require("qrcode");

const app = express();
app.use(cors());
app.use(bodyParser.json());

sgMail.setApiKey(process.env.SENDGRIDAPIKEY);

app.post("/send-email", async (req, res) => {
  try {
    const {
      fullName,
      dob,
      gender,
      occupation,
      maritalStatus,
      phone,
      email,
      address,
      stateResidence,
      lgaResidence,
      stateOrigin,
      lgaOrigin,
      region,
      memberId,
      photoDataUrl, // base64 photo string from frontend
      qrDataUrl     // base64 QR code string from frontend (optional)
    } = req.body;

    // ✅ Generate QR code if frontend didn’t send one
    const qrCodeImage = qrDataUrl || await QRCode.toDataURL(memberId || email);

    // ✅ Build HTML content with proper <img> tags
    const htmlContent = `
      <h2>Dear ${fullName},</h2>
      <p><strong>Notification:</strong> Your membership registration has been successfully completed.</p>

      <h3>📋 Personal Information</h3>
      <ul>
        <li><strong>Full Name:</strong> ${fullName}</li>
        <li><strong>Date of Birth:</strong> ${dob}</li>
        <li><strong>Gender:</strong> ${gender}</li>
        <li><strong>Occupation:</strong> ${occupation}</li>
        <li><strong>Marital Status:</strong> ${maritalStatus}</li>
      </ul>

      <h3>📋 Contact Details</h3>
      <ul>
        <li><strong>Phone:</strong> ${phone}</li>
        <li><strong>Email:</strong> ${email}</li>
        <li><strong>Residential Address:</strong> ${address}</li>
      </ul>

      <h3>📋 Location Details</h3>
      ${
        stateResidence
          ? `<ul>
              <li><strong>State of Residence:</strong> ${stateResidence}</li>
              <li><strong>LGA of Residence:</strong> ${lgaResidence}</li>
              <li><strong>State of Origin:</strong> ${stateOrigin}</li>
              <li><strong>LGA of Origin:</strong> ${lgaOrigin}</li>
            </ul>`
          : `<ul>
              <li><strong>Region/Province:</strong> ${region}</li>
            </ul>`
      }

      <h3>📋 Membership ID</h3>
      <p><strong>${memberId}</strong></p>

      <table style="width:100%; margin:20px 0;">
        <tr>
          <td style="text-align:center; width:50%;">
            <h3>📷 Uploaded Photo</h3>
            ${
              photoDataUrl && photoDataUrl.startsWith("data:image")
                ? `<img src="${photoDataUrl}" alt="Member Photo" width="150" height="150" style="border-radius:8px; border:2px solid #6a0dad;" />`
                : "<p>No photo uploaded</p>"
            }
          </td>
          <td style="text-align:center; width:50%;">
            <h3>🔑 Membership QR Code</h3>
            <img src="${qrCodeImage}" alt="Membership QR Code" width="150" height="150" style="border:2px solid #f1c40f; border-radius:8px;" />
            <p style="font-size:12px; color:#555;">SCAN TO VERIFY ${memberId}</p>
          </td>
        </tr>
      </table>

      <h3>🎉 Welcome Message</h3>
      <p>
        We are honored to welcome you to the <strong>Empyrean Humanitarian Foundation</strong> —
        a community devoted to transforming lives and building a future where dignity, opportunity,
        and prosperity are accessible to all.
      </p>

      <p>With gratitude,<br/>Empyrean Humanitarian Foundation</p>
    `;

    const msg = {
      to: email,
      from: "infotech@empyreanhumanitarianfoundation.com",
      subject: "Welcome to Empyrean Humanitarian Foundation Membership",
      html: htmlContent
    };

    await sgMail.send(msg);
    res.status(200).send("Email sent successfully with photo and QR code");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error sending email");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));