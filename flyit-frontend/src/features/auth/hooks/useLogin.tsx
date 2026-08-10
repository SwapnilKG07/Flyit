import axios from "axios";
import { authApis } from "../../../api/authApi";

export const useLogin = () => {

     const execute = async (payload: { email: string, password: string }) => {
          try {
               const authResponse = await authApis.login(payload.email, payload.password);
               return { data: authResponse, success: true, error: undefined }
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;

                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while logging you in." };
               }
          }
     }
     return { execute };

}