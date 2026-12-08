const con = require("../config/db");

async function createAddress(userId, addressData) {
    const {
        full_name,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        address_type
    } = addressData;

    const [result] = await con.promise().query(
        `INSERT INTO addresses (
            user_id,
            full_name,
            phone,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            country,
            address_type
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            userId,
            full_name,
            phone,
            address_line1,
            address_line2 || null,
            city,
            state,
            postal_code,
            country || "India",
            address_type || "home"
        ]
    );

    return result.insertId;
}
async function getAddressesByUserId(userId) {
    const [rows] = await con.promise().query(
        `SELECT *
         FROM addresses
         WHERE user_id = ?
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
    );

    return rows;
}


async function getAddressById(addressId, userId) {
    const [rows] = await con.promise().query(
        `SELECT *
         FROM addresses
         WHERE id = ? AND user_id = ?`,
        [addressId, userId]
    );

    return rows[0];
}
async function updateAddress(addressId, userId, addressData) {
    const {
        full_name,
        phone,
        address_line1,
        address_line2,
        city,
        state,
        postal_code,
        country,
        address_type
    } = addressData;

    const [result] = await con.promise().query(
        `UPDATE addresses
         SET full_name = ?,
             phone = ?,
             address_line1 = ?,
             address_line2 = ?,
             city = ?,
             state = ?,
             postal_code = ?,
             country = ?,
             address_type = ?
         WHERE id = ? AND user_id = ?`,
        [
            full_name,
            phone,
            address_line1,
            address_line2 || null,
            city,
            state,
            postal_code,
            country || "India",
            address_type || "home",
            addressId,
            userId
        ]
    );

    return result;
}


async function deleteAddress(addressId, userId) {
    const [result] = await con.promise().query(
        `DELETE FROM addresses
         WHERE id = ? AND user_id = ?`,
        [addressId, userId]
    );

    return result;
}
async function setDefaultAddress(addressId, userId) {
    const connection = await con.promise().getConnection();

    try {
        await connection.beginTransaction();

        // Remove default status from all user's addresses
        await connection.query(
            `UPDATE addresses
             SET is_default = FALSE
             WHERE user_id = ?`,
            [userId]
        );

        // Set selected address as default
        const [result] = await connection.query(
            `UPDATE addresses
             SET is_default = TRUE
             WHERE id = ? AND user_id = ?`,
            [addressId, userId]
        );

        if (result.affectedRows === 0) {
            throw new Error("Address not found");
        }

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}
module.exports = {
    createAddress,
    getAddressesByUserId,
    getAddressById,
    updateAddress,
    deleteAddress,
    setDefaultAddress
};