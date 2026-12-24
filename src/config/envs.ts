import 'dotenv/config'
import joi from "joi";

interface EnvVars {
    DATABASE_URL: string;
    NATS_SERVER: string;
}

const envsSchema = joi.object({
    DATABASE_URL: joi.string().required(),
    NATS_SERVER: joi.string().required()
}).unknown(true);

const { error, value } = envsSchema.validate({
    ...process.env,
})

if(error){
    throw new Error("Config validation error: " + error.message);
}

const envVars: EnvVars = value;

export const envs = {
    databaseUrl: envVars.DATABASE_URL,
    natsServer: envVars.NATS_SERVER
}