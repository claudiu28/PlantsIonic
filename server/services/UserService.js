const {PrismaClient} = require("../generated/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../domain/User");
const {JWT_SECRET} = require("../const/constant");

class UserService {
    constructor() {
        this.prisma = new PrismaClient();
    }

    async login(email, password) {
        const userFound = await this.prisma.user.findUnique({
            where: {email},
        });
        if (!userFound) {
            throw new Error("User does not exist");
        }
        const validPassword = await bcrypt.compare(password, userFound?.password);
        if (!validPassword) {
            throw new Error("Invalid password");
        }

        const token = jwt.sign({
            id: userFound?.id,
            email: userFound?.email
        }, JWT_SECRET, {expiresIn: '24h'});

        const userLogged = new User({
            id: userFound?.id,
            name: userFound?.name,
            email: userFound?.email,
            password: userFound?.password,
            createdAt: userFound?.createdAt,
        });
        delete userLogged.password;
        return {user: userLogged.toJSON(), token};
    }
}

module.exports = UserService;