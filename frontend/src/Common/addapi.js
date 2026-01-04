import axios from "axios";

export const registerMedicalShop = async (shopData) => {
    try {
        const res = await axios.post(
            `${process.env.REACT_APP_API_URL}/api/add/addshop`,
            {
                shopName: shopData.shopName,
                ownerName: shopData.ownerName,
                email: shopData.email,
                mobile: shopData.mobile,
                address: shopData.address,
                openingTime: shopData.openingTime,
                closingTime: shopData.closingTime,
                openDays: shopData.openDays,
                latitude: shopData.latitude,
                longitude: shopData.longitude,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
        return res.data;
    } catch (err) {
        if (err.response) {
            return err.response.data;
        }
        throw err;
    }
};
