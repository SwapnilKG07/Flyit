import authApiClient from "./authApiClient";
import type { AuthResponse, RegisterUserInfo } from "../types";


export const authApis = {
     login: async (email: string, password: string): Promise<AuthResponse> => {
          const response = await authApiClient.post('/login', { email, password }
          )
          return response.data;
     },

     signup: async (registerUserInfo: RegisterUserInfo): Promise<AuthResponse> => {
          const response = await authApiClient.post('/signup', registerUserInfo);
          return response.data;
     }
}
