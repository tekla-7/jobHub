import {api} from "../../core/api";
import {User} from "../auth/auth.types";


export const updateName = async (data: {
    name: string;
    password: string;
}) => {
    const res = await api.patch("/users/me/name", data);
    return res.data;
};

export const updateEmail = async (data: {
    email: string;
    password: string;
}) => {
    const res = await api.patch("/users/me/email", data);
    return res.data;
};
export const changePassword = (body: { currentPassword: string; newPassword: string }) => api.patch('/auth/change-password', body).then((r) => r.data);
export const deleteAccount = () => api.delete('/users/me').then((r) => r.data);
