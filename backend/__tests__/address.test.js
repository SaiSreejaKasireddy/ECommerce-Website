
const {
    addAddress,
    getUserAddresses,
    getUserAddressById,
    updateUserAddress,
    deleteUserAddress,
    makeDefaultAddress
} = require("../src/services/addressService");

const {
    createUser,
    deleteUser
} = require("../src/models/userModel");

const {
    getAddressesByUserId
} = require("../src/models/addressModel");

const db = require("../src/config/db");

let testUserId;

const addressData = {
    full_name: "Address Tester",
    phone: "9876543210",
    address_line1: "Hitech City",
    address_line2: "Near Metro Station",
    city: "Hyderabad",
    state: "Telangana",
    postal_code: "500081",
    country: "India",
    address_type: "home"
};

beforeAll(async () => {
    testUserId = await createUser({
        first_name: "Address",
        last_name: "Tester",
        email: `address.test.${Date.now()}@example.com`,
        password: "testpassword",
        phone: "9876543211"
    });
});

afterEach(async () => {
    if (testUserId) {
        await db.promise().query(
            "DELETE FROM addresses WHERE user_id = ?",
            [testUserId]
        );
    }
});

test("addAddress should create a new address", async () => {
    const address = await addAddress(testUserId, addressData);

    expect(address.address_id).toBeDefined();
    expect(address.full_name).toBe("Address Tester");
    expect(address.city).toBe("Hyderabad");
});

test("getUserAddresses should return user's addresses", async () => {
    await addAddress(testUserId, addressData);

    const addresses = await getUserAddresses(testUserId);

    expect(Array.isArray(addresses)).toBe(true);
    expect(addresses).toHaveLength(1);
    expect(addresses[0].city).toBe("Hyderabad");
});

test("getUserAddressById should return the correct address", async () => {
    const createdAddress = await addAddress(testUserId, addressData);

    const address = await getUserAddressById(
        testUserId,
        createdAddress.address_id
    );

    expect(address).toBeDefined();
    expect(address.id).toBe(createdAddress.address_id);
    expect(address.full_name).toBe("Address Tester");
});

test("addAddress should reject an invalid phone number", async () => {
    await expect(
        addAddress(testUserId, {
            ...addressData,
            phone: "12345"
        })
    ).rejects.toThrow("Invalid phone number");
});

test("updateUserAddress should update address details", async () => {
    const createdAddress = await addAddress(testUserId, addressData);

    const updatedAddress = await updateUserAddress(
        testUserId,
        createdAddress.address_id,
        {
            ...addressData,
            city: "Bangalore",
            address_type: "work"
        }
    );

    expect(updatedAddress.city).toBe("Bangalore");
    expect(updatedAddress.address_type).toBe("work");
});

test("makeDefaultAddress should set the selected address as default", async () => {
    const firstAddress = await addAddress(testUserId, addressData);

    const secondAddress = await addAddress(testUserId, {
        ...addressData,
        address_line1: "Gachibowli"
    });

    const result = await makeDefaultAddress(
        testUserId,
        secondAddress.address_id
    );

    expect(result.is_default).toBe(1);

    const addresses = await getAddressesByUserId(testUserId);

    const defaultAddresses = addresses.filter(
        address => address.is_default === 1
    );

    expect(defaultAddresses).toHaveLength(1);
    expect(defaultAddresses[0].id).toBe(secondAddress.address_id);
});

test("getUserAddressById should reject an invalid address ID", async () => {
    await expect(
        getUserAddressById(testUserId, 0)
    ).rejects.toThrow("Invalid address ID");
});

test("deleteUserAddress should delete the selected address", async () => {
    const createdAddress = await addAddress(testUserId, addressData);

    const result = await deleteUserAddress(
        testUserId,
        createdAddress.address_id
    );

    expect(result.message).toBe("Address deleted successfully");

    const addresses = await getUserAddresses(testUserId);

    expect(addresses).toHaveLength(0);
});

afterAll(async () => {
    if (testUserId) {
        await db.promise().query(
            "DELETE FROM addresses WHERE user_id = ?",
            [testUserId]
        );

        await deleteUser(testUserId);
    }

    await db.promise().end();
});
