const crypto = require("crypto");

const generatePassword = () => {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const number = "0123456789";
    const special = "@$!%*?&";
    const all = upper + lower + number + special;

    let password = "";

    password += upper[crypto.randomInt(upper.length)];
    password += lower[crypto.randomInt(lower.length)];
    password += number[crypto.randomInt(number.length)];
    password += special[crypto.randomInt(special.length)];

    for (let i = 0; i < 8; i++) {
        password += all[crypto.randomInt(all.length)];
    }

    return password;
};

module.exports = generatePassword;