import aj from "../config/arcjet.js";

const arcjetMiddleware = async (req, res, next) => {
    try {
        const decision = await aj.protect(req, { requested: 1 }); // Deduct 1 token from the bucket
    
        if (decision.isDenied()) {   
            if (decision.reason.isRateLimit()) {
                return res.status(429).json({ error: "Too Many Requests" });
            } else if (decision.reason.isBot()) {
                return res.status(403).json({ error: "No bots allowed" });
            } else {
                return res.status(403).json({ error: "Access denied" });
            }
        }
    
        next();
    } catch (error) {
        console.log("Error on arcjet middleware: ", error);
        next(error)
    }
}

export default arcjetMiddleware;