// User model — password hamesha bcrypt hash hokar save hota hai
// aur default queries me kabhi return nahi hota (select: false).
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [60, "Name must be 60 characters or fewer"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true, // "A@b.com" aur "a@b.com" ek hi user maana jaye
      maxlength: 254,
    },
    password: {
      type: String,
      required: true,
      select: false, // password galti se bhi response me na jaye
    },
    // Forgot password: sirf token ka sha256 hash save hota hai (asli token sirf email me jaata hai)
    resetPasswordTokenHash: { type: String, select: false, index: true },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true },
);

// Save se pehle password hash karo (sirf tab jab badla ho)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Login ke waqt plain password ko hash se compare karo
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

// JSON me convert karte waqt sensitive fields hata do
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordTokenHash;
    delete ret.resetPasswordExpires;
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.model("User", userSchema);
export default User;
