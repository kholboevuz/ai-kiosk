import axios from "axios";

const url = `${process.env.NEXT_PUBLIC_BASE_URL}/api`;

export const axiosClient = axios.create({
    baseURL: url,
    headers: {
        "Content-Type": "application/json",
    },
});