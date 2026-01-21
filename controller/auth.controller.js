import mongoose from "mongoose";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/env.js";
import jwt from "jsonwebtoken";

export const signUp = async(req, res, next) => {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
        const { username, email, password } = req.body;

        // Check is the user already exists
        // If exists, throw an error
        const userExists = await User.findOne({filter: {email}}); // Replace with actual user existence check
        if (userExists) {   
            const error = new Error("User already exists");
            error.statusCode  = 409; // 409 is for conflict or duplicate entry
            throw error;
        }

        // If not, create the user
        // Hash the password before saving
        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);

        const newUsers = await User.create([{username, email, password: hashPassword}], {session});

        const token = jwt.sign({userID: newUsers[0]._id}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN});
        await session.commitTransaction()
        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                token,
                user: newUsers[0]
            }
        }); 
    } catch (error) {
        await session.abortTransaction()
        session.endSession()
        next(error)
    }
};

export const signIn = async(req, res, next) => {
    try {
        const { email, password } = req.body;

        // Check if the user exist 
        const user = await User.findOne({email});
        if (!user) {
            const error = new Error("User does not exist");
            error.statusCode = 404;
            throw error;
        }
        
        // If user exists, compare the password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const error = new Error("Invalid credentials");
            error.statusCode = 401; // Unauthorized
            throw error;
        }      
        const token = jwt.sign({userID: user._id}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN});     
        res.status(200).json({
            success: true,
            message: "User signed in successfully",
            data: {
                token,
                user
            }
        });                     
    } catch (error) {
        next(error)
    }
};

export const signOut = async(req, res, next) => {
    res.send("Log Out");
};

