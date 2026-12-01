// Creates the first admin account (or promotes an existing one).
//   node scripts/createAdmin.js you@example.com "A Strong Password" "Your Name"
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/userModel");

(async () => {
  const [emailArg, password, name] = process.argv.slice(2);
  const email = emailArg?.toLowerCase().trim();
  if (!email || !password) throw new Error('Usage: node scripts/createAdmin.js you@example.com "password" "Your Name"');
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "Admin";
    existing.accountStatus = "Active";
    await existing.save();
    console.log(`Promoted ${email} to Admin (password unchanged).`);
  } else {
    await User.create({ name: name || "Admin", email, password: await bcrypt.hash(password, 10), role: "Admin" });
    console.log(`Created admin ${email}.`);
  }
  process.exit(0);
})().catch((error) => { console.error(error.message); process.exit(1); });
