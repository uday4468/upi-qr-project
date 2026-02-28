const express = require("express");
const bodyParser = require("body-parser");
const QRCode = require("qrcode");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let storedData = {};

// Submit route
app.post("/submit", async (req, res) => {
  const { upi, name, policy, amount } = req.body;

  const id = uuidv4();

  const upiString = `upi://pay?pa=${upi}&pn=${name}&am=${amount}&tn=Policy-${policy}`;
  const qrImage = await QRCode.toDataURL(upiString);

  storedData[id] = {
    upi,
    name,
    policy,
    amount,
    qrImage
  };

  res.redirect(`/verify/${id}`);
});

// Verification page (GET)
app.get("/verify/:id", (req, res) => {
  res.send(`
    <h2>Enter Policy Number to View QR Details</h2>
    <form action="/verify/${req.params.id}" method="POST">
      <input type="text" name="policy" placeholder="Enter Policy Number" required>
      <button type="submit">Verify</button>
    </form>
  `);
});

// Verification logic (POST)
app.post("/verify/:id", (req, res) => {
  const data = storedData[req.params.id];

  if (!data) return res.send("Invalid Link");

  if (req.body.policy !== data.policy) {
    return res.send(`
      <h2>Enter Policy Number to View QR Details</h2>
      <form action="/verify/${req.params.id}" method="POST">
        <input type="text" name="policy" placeholder="Enter Policy Number" required>
        <button type="submit">Verify</button>
      </form>
      <p style="color:red; margin-top:10px;">
        Please enter the correct policy number.
      </p>
    `);
  }

  res.send(`
    <h2>UPI QR Details</h2>
    <p><strong>Name:</strong> ${data.name}</p>
    <p><strong>UPI:</strong> ${data.upi}</p>
    <p><strong>Policy:</strong> ${data.policy}</p>
    <p><strong>Amount:</strong> ₹${data.amount}</p>
    <img src="${data.qrImage}" />
  `);
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:3000");
});