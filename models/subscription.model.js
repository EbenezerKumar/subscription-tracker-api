 import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name: { type: String, required: [true, "Subscription name is required"], trim: true, minLength: 2, maxLength: 100 },
    price: { type: Number, required: [true, "Subscription price is required"], min: [0, "Price cannot be greater than 0"] },
    currency: { type: String, enum: ["USD", "EUR", "GBP"], default: "USD", required: [true, "Currency is required"], trim: true, length: 3 },
    frequency: { type: String, enum: ["daily", "weekly", "monthly", "yearly"], required: [true, "Frequency is required"] },
    category: { type: String, enum: ["entertainment", "productivity", "education", "health", "other"], default: "other", required: [true, "Category is required"] },
    paymentMethod: { type: String, enum: ["credit_card", "debit_card", "paypal", "bank_transfer", "other"], default: "other", required: [true, "Payment method is required"] },
    status: { type: String, enum: ["active", "paused", "canceled", "expired"], default: "active" },
    startDate: { type: Date, required: [true, "Start date is required"], validate: {validator: (value) => {return value <= new Date();}, message: "Start date cannot be in the future"} },
    renewalDate: { type: Date, validate: {validator: function(value) {return value > this.startDate}, message: "Renewal date must be after start date"} },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    // billingCycle: { type: String, enum: ["monthly", "yearly"], required: [true, "Billing cycle is required"] },
    // nextBillingDate: { type: Date, required: [true, "Next billing date is required"] },
}, { timestamps: true });

// Auto-update renewalDate based on frequency and startDate
subscriptionSchema.pre("save", function() {
    if(!this.renewalDate) {
        const renewalPeriods = {
            daily: 1,
            weekly: 7,
            monthly: 30,
            yearly: 365
        };

        this.renewalDate = new Date(this.startDate);
        this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);
    }

    // Auto-update the status to expired if renewalDate has passed
    if(this.renewalDate < new Date()) {
        this.status = "expired";
    }
})

const Subscription = mongoose.model("Subscription", subscriptionSchema)

export default Subscription;