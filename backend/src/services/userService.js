const jwt=require("jsonwebtoken");
const bcrypt = require("bcrypt");

const { getAllUsers,getUserById,getUserByEmail,getUserByEmailSafe,createUser,updateUser,deleteUser } =require("../models/userModel");
const {validateUser,validateUserUpdate}=require("../Validation/userValidation");

async function fetchAllUsers(){
    const users=await getAllUsers();
    return users;
}
async function fetchUserById(id){
    const user=await getUserById(id);
    return user;
}

async function fetchUserByEmail(email){
    const user=await getUserByEmailSafe(email);
    return user;
}
// postuser updateuser deleteuser



async function addUser(userData) {
    const validationError = validateUser(userData);

    if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    throw error;
}
    const existingUser = await getUserByEmail(userData.email);

    if (existingUser) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const userWithHashedPassword = {
        ...userData,
        password: hashedPassword
    };

    const userId = await createUser(userWithHashedPassword);

    return userId;
}





async function loginUser(loginData) {
    const { email, password } = loginData;

    // 1. Check whether the user exists
    const user = await getUserByEmail(email);

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 2. Check whether the account is active
    if (user.status !== "active") {
        const error = new Error("Account is inactive");
        error.statusCode = 403;
        throw error;
    }

    // 3. Compare entered password with stored password hash
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 4. Return safe user information
    // Get safe user information
const safeUser = await getUserByEmailSafe(email);

// Check JWT configuration
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
}

// Generate JWT token
const token = jwt.sign(
    {
        id: safeUser.id,
        role: safeUser.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
);

// Return token and safe user information
return {
    token,
    user: safeUser
};
}


//put method updation
async function editUser(id,userData){
    const validationError=validateUserUpdate(userData);
    if(validationError){
        const error=new Error(validationError);
        error.statusCode=400;
        throw error;
    }
    const existingUser=await getUserById(id);
    if(!existingUser){
        const error=new Error("User not found");
        error.statusCode=404;
        throw error;
    }
    const emailUser=await getUserByEmail(userData.email);
    if(emailUser && emailUser.id !==Number(id)){
        const error=new Error("Email already registered");
        error.statusCode=409;
        throw error;
    }
    const result=await updateUser(id,userData);
    return result;
}

//delete
async function removeUser(id){
    const existingUser =await getUserById(id);
    if(!existingUser){
        const error=new Error("User not found");
        error.statusCode=404;
        throw error;
    }
    const result=await deleteUser(id);
    return result;
}

module.exports={
    fetchAllUsers,
    fetchUserById,
    fetchUserByEmail,
    addUser,
    loginUser,
    editUser,
    removeUser

};