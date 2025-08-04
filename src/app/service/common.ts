import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AES } from 'crypto-js';
import * as CryptoJS from 'crypto-js'

@Injectable({
  providedIn: 'root'
})
export class Common {

  constructor() { }
  // * ENCRYPTION
  encryptData(value: any) {
    return AES.encrypt(
      JSON.stringify(value),
      environment.SECRETKEY
    ).toString();
  }

  // * DECRYPTION
  decryptData(value: any) {
    return JSON.parse(
      AES.decrypt(value.data, environment.SECRETKEY).toString(
        CryptoJS.enc.Utf8
      )
    );
  }

  checkPrivileges(option: any) {
    let privileges = localStorage.getItem('privileges')
    if (privileges?.includes(option)) {
      return true

    } else {
      return false
    }

  }

}
