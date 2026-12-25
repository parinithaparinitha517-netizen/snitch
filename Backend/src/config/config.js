import dotenv from "dotenv";

dotenv.config();

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!mongoUri) {
    throw new Error("MONGO_URI or MONGODB_URI is not defined in environment variables");
}
if(!process.env.JWT_SECRET){
    throw new Error("JWT_SECRET is not defined in environmental variables")
}
if(!process.env.CLIENT_SECRET){
    throw new Error("CLIENT_SECRET is not defined in environmental variables")
}
if(!process.env.CLIENT_ID){
    throw new Error("CLIENT_ID is not defined in environmental variables")
}
if(!process.env.imagekit_private_key){
    throw new Error("imagekit_private_key is not defined in environmental variables")
}

export const config = {
    MONGO_URI: process.env.MONGO_URI || process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    CLIENT_ID: process.env.CLIENT_ID,

    IMAGEKIT_PRIVATE_KEY: process.env.imagekit_private_key,

};
