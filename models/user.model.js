import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: { type: String, required: [true, "Username is required"], unique: true, trim: true, minlength: 3, maxLength: 50 },
    email: { type: String, required: [true, "Email is required"], unique: true, trim: true, lowerCase: true, match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"] },
    password: { type: String, required: [true, "Password is required"], minLength: 6},
}, { timestamps: true });

const User = new mongoose.model("User", userSchema)

export default User;    