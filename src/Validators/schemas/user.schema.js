import Joi from "joi";


export const SignUpSchema= {
    body:Joi.object({
        firstName:Joi.string().required(),
        lastName:Joi.string().required(),
        email:Joi.string().email().required(),
        password:Joi.string().required(),
        age:Joi.number().required(),
        gender:Joi.string().required(),
        phoneNumber:Joi.string().required(),
        role:Joi.string().required(),
    })
}