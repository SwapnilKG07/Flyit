import axios from "axios";
import { authApis } from "../../../api/authApi";
import type { RegisterUserInfo } from "../../../types";

export const useSignup = () => {

     const execute = async (payload: RegisterUserInfo) => {

          try {
               const authResponse = await authApis.signup(payload);
               return { success: true, authResponse };
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;
                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while creating account." };
               }
          }
     }

     return { execute };

}