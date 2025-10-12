import { Injectable } from '@angular/core';
import { User } from '../models/user.interface';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  currentUser(): User {
    return {
      id: 'user123',
      email: 'user@example.com',
      isLoyaltyMember: true
    } as User;
  }
}
