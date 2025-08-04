import { CommonModule } from '@angular/common';
import { Component, inject, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { provideNativeDateAdapter } from '@angular/material/core';


@Component({

  selector: 'app-employee-page',
  imports: [MatInputModule,
    MatIconModule,
    MatFormFieldModule,
    FormsModule, CommonModule, MatDatepickerModule,
    MatNativeDateModule, MatFormFieldModule, MatInputModule, MatDatepickerModule],
  templateUrl: './employee-page.html',
    standalone: true,
  styleUrl: './employee-page.scss',
})
export class EmployeePage {
  usersService: UsersService = inject(UsersService);
  common: Common = inject(Common)
  user: any[] = []
  attendance: any;
  clockInTime: Date | null = null;
  elapsedTime: string = '00:00:00';
  startDate: Date | null = null;
  endDate: Date | null = null;
  selectedDate: Date | null = null;

  currentTime: string = '';
  isClockedIn: boolean = false;
  elapsedTimer: any;
  currentTimeTimer: any;
  timer: string = '00:00:00';
  private timerInterval: any;
  totalItems = 0;

  searchText: string = '';
  pageSize: number = 7;
  pageIndex: number = 0;

  showFilters: boolean = false

  constructor(private ngZone: NgZone) { }

  ngOnInit() {
    const userId = localStorage.getItem('userId');
    if (userId) {
      const req = { userId: parseInt(userId) };
      this.usersService.getUsersById({ data: this.common.encryptData(req) }).subscribe({
        next: (res: any) => {
          const userData = this.common.decryptData({ data: res });
          this.user = userData;
          console.log("User detail:", userData);
        },
        error: (err) => {
          console.error('Failed to fetch user detail', err);
        }
      });
    }
    this.getAttendance();



    const isClockedIn = localStorage.getItem('isClockedIn');
    this.isClockedIn = isClockedIn === 'true';

    if (this.isClockedIn) {
      const storedTime = localStorage.getItem('clockInTime');
      if (storedTime) {
        this.clockInTime = new Date(storedTime);
         this.startTimer(this.clockInTime);

      }
    }
  }


  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.timer = '00:00:00';
    }
  }


  showClockInTime() {
    if (this.clockInTime) {
      console.log('Clocked in at:', this.clockInTime.toLocaleTimeString());
    } else {
      console.log('Not clocked in yet');
    }
  }

  startTimer(startTime: Date) {
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      const now = new Date();
      const diff = now.getTime() - new Date(startTime).getTime();

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      this.timer =
        `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
    }, 1000);
  }

  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }


  getAttendance() {
    const userId = localStorage.getItem('userId');

    const req = {
      usersId: userId,
      startDate: this.startDate ? this.formatDate(this.startDate) : null,
      endDate: this.endDate ? this.formatDate(this.endDate) : null,
      limit: 80,
      offset: 0

    };
    console.log(req);
    console.log(this.common.encryptData(req));


    this.usersService.getAttendanceByUser({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("User detail:", userData);
        this.user = userData.data;
        // console.log('userId:', userId);
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }


  formatDate(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }


  clockIn() {

    function toISTString(date: Date): string {
      return new Date(date.getTime() + (5.5 * 60 * 60 * 1000)) // Add 5:30
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
    }
    const clockInTime = new Date();

    const istClockIn = toISTString(clockInTime);
    const userId = parseInt(localStorage.getItem('userId')!);

    const payload = {
      users_id: userId,
      clock_in: istClockIn
    };
    this.usersService.addAttendance({ data: this.common.encryptData(payload) }).subscribe({
      next: (res: any) => {
        const attendanceData = this.common.decryptData({ data: res });
        this.attendance = attendanceData;
        console.log("User detail:", attendanceData);
        localStorage.setItem('isClockedIn', 'true');
        localStorage.setItem('clockInTime', clockInTime.toString());

        this.startTimer(clockInTime);

        this.isClockedIn = true;
        this.getAttendance()
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }

  clockOut() {
    function toISTString(date: Date): string {
      return new Date(date.getTime() + (5.5 * 60 * 60 * 1000))
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
    }
    const clockOutTime = new Date();
    const istClockOut = toISTString(clockOutTime);
    const userId = parseInt(localStorage.getItem('userId')!);

    const payload = {
      users_id: userId,
      clock_out: istClockOut
    };

    this.usersService.updateAttendance({ data: this.common.encryptData(payload) }).subscribe({
      next: (res: any) => {
        const result = this.common.decryptData({ data: res });
        console.log("Clock-out success:", result);
        localStorage.removeItem('isClockedIn');
        localStorage.removeItem('clockInTime');
        this.stopTimer();
        this.isClockedIn = false;
        this.getAttendance()
      },
      error: (err) => {
        console.error("Clock-out error:", err);
      }
    });
  }
  nextPage() {
    if ((this.pageIndex + 1) * this.pageSize < this.totalItems) {
      this.pageIndex++;

      this.getAttendance();
    }
  }
  prevPage() {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.getAttendance();
    }
  }



  toggleClock() {
    if (this.isClockedIn) {
      this.clockOut();
    } else {
      this.clockIn();
    }
    this.isClockedIn = !this.isClockedIn
  }

  toggleFilter() {
    this.showFilters = !this.showFilters
  }

}
