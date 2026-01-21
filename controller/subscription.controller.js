import { SERVER_URL } from '../config/env.js';
import { workflowClient } from '../config/upstash.js';
import Subscription from '../models/subscription.model.js';``

export const createSubscription = async(req, res, next) => {
try {
    console.log("Inside createSubscription controller");
    
    const subscription = await Subscription.create({...req.body, user: req.user._id });

    const { workflowRunId } = await workflowClient.trigger({
        url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
        body: { subscriptionId: subscription._id.toString() },
        headers: {
            'Content-Type': 'application/json'
        },
        retries: 0,
    })

    res.status(201).json({ success: true, data:{subscription, workflowRunId}, message: "Subscription created successfully" });
} catch (error) {
console.log("error on createSubscription >>>", error.message)
    next(error);
}
};

export const getUserSubscriptions = async(req, res, next) => {
    try {
        const userId = req.params.id;
        if(userId !== req.user._id.toString()) {
            const error = new Error("Unauthorized access to subscriptions");
            error.status = 403;
            throw error;
        }       

        const subscriptions = await Subscription.find({ user: userId });

        res.status(200).json({ success: true, data: subscriptions });
    } catch (error) {
        next(error);
    }
};