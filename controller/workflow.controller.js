import dayjs from "dayjs";

import { createRequire } from "module";
import Subscription from "../models/subscription.model.js";
import { sendReminderEmail } from "../utils/send-email.js";

const require = createRequire(import.meta.url);

const { serve } = require("@upstash/workflow/express");

const REMINDERS = [7, 5, 2, 1];

export const sendReminders = serve(async (context) => {
    const { subscriptionId } = context.requestPayload;

    const subscription = await fetchSubscription(context, subscriptionId);

    if (!subscription || subscription.status !== "active") return

    const renewalDate = dayjs(subscription.renewalDate);

    if (renewalDate.isBefore(dayjs())) {
        console.log(`Subscription ${subscription._id} is past due for renewal. stopping workflow.`);
    }

    for (const daysBefore of REMINDERS) {
        const reminderDate = renewalDate.subtract(daysBefore, "day");

        if (reminderDate.isAfter(dayjs())) {
            console.log("Before sleep")
            await sleepUntilReminder(context, `Reminder ${daysBefore} days before`, reminderDate);
            console.log("After sleep")
        }

        console.log("before trigger")

        if(dayjs().isSame(reminderDate, 'day')) {
            await triggerReminder(context, `${daysBefore} days before reminder`, subscription);
        }
    }
});

// helper functions
const fetchSubscription = async (context, subscriptionId) => {
    return await context.run('get subscription', async() => {
        return await Subscription.findById(subscriptionId).populate('user', 'name email');
    });
};

const sleepUntilReminder = async (context, label, date) => {
        console.log(`Sleeping until ${label} reminder date: ${date}`);
        await context.sleepUntil(label, date.toDate());
}

const triggerReminder = async(context, label, subscription) => {
    console.log("triggered")
    return await context.run(label, async() => {
        console.log(`Triggering ${label} reminder`);
        await sendReminderEmail({to: subscription.user.email, type: label, subscription});    
    });
}

