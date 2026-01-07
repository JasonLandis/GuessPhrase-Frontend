import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  createPhraseSchema,
  TCreatePhraseSchema,
  updatePhraseSchema,
  TUpdatePhraseSchema,
  TUserPhraseManagementCollectionSchema,
  TUserPhraseManagementDateDataSchema,
} from '@jlandis1/guessphrase-shared';
import { PhraseManagementService } from './phrasemanagement.service';
import { ProfileService } from '../profile.service';
import { zodValidator, ControlsOf } from '../../../utils/zodvalidator';
import { TState } from '../../../models/state';
import { returnErrorState } from '../../../utils/returnerrorstate';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-phrasemanagement',
  imports: [FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './phrasemanagement.component.html',
  styleUrl: './phrasemanagement.component.scss',
})
export class PhraseManagementComponent implements OnInit {
  private phraseManagementService = inject(PhraseManagementService);
  private profileService = inject(ProfileService);

  public managementData: TUserPhraseManagementCollectionSchema = {
    phrases: {},
    date_data: {},
  };

  public friends: string[] = [];
  public view = 'TOTAL';

  public dates: string[] = []; // ['yyyy-mm-dd']
  public selectedDate = ''; // 'yyyy-mm-dd'
  public selectedYear = new Date().getFullYear();
  public applicableYears: number[] = [];
  public firstDayIndex = 0; // Index of the first day of the year (0=Sun, 1=Mon, ...)

  public monthPrefixes = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  public weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  public displayLargeCalendar = window.innerWidth > 1000;
  public months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  public weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  public selectedMonthIndex = 0;
  public calendarDates: string[] = []; // [yyyy-mm-dd, yyyy-mm-dd]
  public dateString = ''; // December 25th, 2025
  public tooltips: Record<string, string> = {};

  public today = new Date();
  public todayDate = ''; // yyyy-mm-dd

  public statePage: TState = { status: 'LOADING' };

  public stateCreate: TState = { status: 'EMPTY' };
  public createPhraseModalOpen = false;
  public triedCreate = false;
  public createForm = new FormGroup<ControlsOf<TCreatePhraseSchema>>(
    {
      phrase: new FormControl('', { nonNullable: true }),
      hint: new FormControl('', { nonNullable: true }),
      date: new FormControl('', { nonNullable: true }),
      to_user: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(createPhraseSchema)] }
  );

  public stateUpdate: TState = { status: 'EMPTY' };
  public updatePhraseModalOpen = false;
  public triedUpdate = false;
  public updateForm = new FormGroup<ControlsOf<TUpdatePhraseSchema>>(
    {
      phrase_id: new FormControl(0, { nonNullable: true }),
      phrase: new FormControl('', { nonNullable: true }),
      hint: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(updatePhraseSchema)] }
  );
  public updateUser = '';

  public stateDelete: TState = { status: 'EMPTY' };
  public deletePhraseModalOpen = false;
  public deleteDateData: TUserPhraseManagementDateDataSchema | null = null;

  public ngOnInit(): void {
    const startYear = 2026;
    this.applicableYears = Array.from({ length: this.today.getFullYear() - startYear + 2 }, (_, i) => startYear + i);

    this.createDateGraph();

    const today = new Date();
    this.selectedDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    this.todayDate = this.selectedDate;
    this.selectedMonthIndex = +this.selectedDate.substring(5, 7) - 1;
    this.selectedYear = +this.selectedDate.substring(0, 4);
    this.dateString = `${this.months[+this.selectedDate.substring(5, 7) - 1]} ${+this.selectedDate.substring(8, 10)}, ${this.selectedDate.substring(0, 4)}`;
    this.setCalendarDisplay();

    this.phraseManagementService.getPhraseManagementData().subscribe({
      next: (result: TUserPhraseManagementCollectionSchema) => {
        this.managementData = result;
        this.getFriends();
      },
      error: err => {
        this.statePage = returnErrorState(err);
      },
    });
  }

  public createDateGraph(): void {
    const start = new Date(this.selectedYear, 0, 1);
    this.firstDayIndex = start.getDay();
    const nextYear = new Date(this.selectedYear + 1, 0, 1);
    this.tooltips = {};
    this.dates = [];
    for (let d = new Date(start); d < nextYear; d = new Date(d.setDate(d.getDate() + 1))) {
      this.tooltips[d.toISOString().slice(0, 10)] = d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      this.dates.push(d.toISOString().slice(0, 10));
    }
  }

  public getFriends(): void {
    this.profileService.getFriends().subscribe({
      next: result => {
        this.friends = result;
        this.statePage.status = 'EMPTY';
      },
      error: err => {
        this.statePage = returnErrorState(err);
      },
    });
  }

  public navigateLeft(): void {
    this.selectedMonthIndex--;
    if (this.selectedMonthIndex === -1) {
      this.selectedMonthIndex = 11;
      this.selectedYear--;
      this.createDateGraph();
    }
    this.setCalendarDisplay();
  }

  public navigateRight(): void {
    this.selectedMonthIndex++;
    if (this.selectedMonthIndex === 12) {
      this.selectedMonthIndex = 0;
      this.selectedYear++;
      this.createDateGraph();
    }
    this.setCalendarDisplay();
  }

  public setCalendarDisplay(): void {
    this.calendarDates = [];
    const selectedMonthStart = new Date(this.selectedYear, this.selectedMonthIndex, 1);
    const selectedMonthEnd = new Date(this.selectedYear, this.selectedMonthIndex + 1, 0);

    const startingWeekday = selectedMonthStart.getDay();
    const endingDate = selectedMonthEnd.getDate();

    const monthString = this.selectedMonthIndex < 9 ? `0${this.selectedMonthIndex + 1}` : `${this.selectedMonthIndex + 1}`;

    let day = 1;
    for (let i = 0; i < 42; i++) {
      if (i >= startingWeekday && day <= endingDate) {
        this.calendarDates.push(day < 10 ? `${this.selectedYear}-${monthString}-0${day}` : `${this.selectedYear}-${monthString}-${day}`);
        day++;
      } else if (i === 28 || i === 35) {
        break;
      } else {
        this.calendarDates.push('');
      }
    }
  }

  public prepareData(data: TUserPhraseManagementDateDataSchema, option: 'CREATE' | 'UPDATE' | 'DELETE'): void {
    if (option === 'CREATE') {
      this.createForm.patchValue({ to_user: data.to_user });
      this.createForm.patchValue({ date: this.selectedDate });
      this.createPhraseModalOpen = true;
    } else if (option === 'UPDATE') {
      this.updateForm.patchValue({ phrase_id: data.phrase_id });
      this.updateForm.patchValue({ phrase: data.phrase });
      this.updateForm.patchValue({ hint: data.hint });
      this.updateUser = data.to_user;
      this.updatePhraseModalOpen = true;
    } else {
      this.deleteDateData = data;
      this.deletePhraseModalOpen = true;
    }
  }

  public clearData(option: 'CREATE' | 'UPDATE' | 'DELETE'): void {
    if (option === 'CREATE') {
      this.createForm.reset();
      this.triedCreate = false;
      this.createPhraseModalOpen = false;
    } else if (option === 'UPDATE') {
      this.updateForm.reset();
      this.updateUser = '';
      this.triedUpdate = false;
      this.updatePhraseModalOpen = false;
    } else {
      this.deleteDateData = null;
      this.deletePhraseModalOpen = false;
    }
  }

  public createPhrase(): void {
    this.triedCreate = true;
    if (this.createForm.invalid) return;
    this.stateCreate.status = 'LOADING';
    this.phraseManagementService.createPhrase(this.createForm.value as TCreatePhraseSchema).subscribe({
      next: (result: number) => {
        this.managementData.phrases['TOTAL'] += 1;
        if (this.managementData.date_data['TOTAL'][this.selectedDate]) {
          this.managementData.date_data['TOTAL'][this.selectedDate].push({
            phrase_id: result,
            phrase: this.createForm.controls.phrase.value.toLowerCase(),
            hint: this.createForm.controls.hint.value ?? undefined,
            to_user: this.createForm.controls.to_user.value,
          });
        } else {
          this.managementData.date_data['TOTAL'][this.selectedDate] = [
            {
              phrase_id: result,
              phrase: this.createForm.controls.phrase.value.toLowerCase(),
              hint: this.createForm.controls.hint.value ?? undefined,
              to_user: this.createForm.controls.to_user.value,
            },
          ];
        }
        const userKey = `U-${this.createForm.value.to_user}`;
        if (!this.managementData.date_data[userKey]) {
          this.managementData.date_data[userKey] = {};
          this.managementData.phrases[userKey] = 0;
        }

        this.managementData.phrases[userKey] += 1;
        this.managementData.date_data[userKey][this.selectedDate] = [
          {
            phrase_id: result,
            phrase: this.createForm.controls.phrase.value.toLowerCase(),
            hint: this.createForm.controls.hint.value ?? undefined,
            to_user: this.createForm.controls.to_user.value,
          },
        ];
        this.clearData('CREATE');
        this.stateCreate.status = 'EMPTY';
      },
      error: err => {
        this.stateCreate = returnErrorState(err);
      },
    });
  }

  public get zodErrorsCreate(): Record<string, string[]> | undefined {
    return this.createForm.errors?.['zod'];
  }

  public updatePhrase(): void {
    this.triedUpdate = true;
    if (this.updateForm.invalid) return;
    this.stateUpdate.status = 'LOADING';
    this.phraseManagementService.updatePhrase(this.updateForm.value as TUpdatePhraseSchema).subscribe({
      next: () => {
        this.managementData.date_data['TOTAL'][this.selectedDate].find(p => p.phrase_id === this.updateForm.controls.phrase_id.value)!.phrase =
          this.updateForm.controls.phrase.value.toLowerCase();
        this.managementData.date_data['TOTAL'][this.selectedDate].find(p => p.phrase_id === this.updateForm.controls.phrase_id.value)!.hint =
          this.updateForm.controls.hint.value ?? undefined;
        this.managementData.date_data[`U-${this.updateUser}`][this.selectedDate].find(
          p => p.phrase_id === this.updateForm.controls.phrase_id.value
        )!.phrase = this.updateForm.controls.phrase.value.toLowerCase();
        this.managementData.date_data[`U-${this.updateUser}`][this.selectedDate].find(
          p => p.phrase_id === this.updateForm.controls.phrase_id.value
        )!.hint = this.updateForm.controls.hint.value ?? undefined;
        this.clearData('UPDATE');
        this.stateUpdate.status = 'EMPTY';
      },
      error: err => {
        this.stateUpdate = returnErrorState(err);
      },
    });
  }

  public get zodErrorsUpdate(): Record<string, string[]> | undefined {
    return this.updateForm.errors?.['zod'];
  }

  public deletePhrase(): void {
    this.stateDelete.status = 'LOADING';
    this.phraseManagementService.deletePhrase(this.deleteDateData!.phrase_id).subscribe({
      next: () => {
        this.managementData.phrases['TOTAL'] -= 1;
        delete this.managementData.date_data['TOTAL'][this.selectedDate];
        this.managementData.phrases[`U-${this.deleteDateData!.to_user}`] -= 1;
        delete this.managementData.date_data[`U-${this.deleteDateData!.to_user}`][this.selectedDate];
        this.clearData('DELETE');
        this.stateDelete.status = 'EMPTY';
      },
      error: err => {
        this.stateDelete = returnErrorState(err);
      },
    });
  }

  @HostListener('window:resize')
  adjustCalendarDisplay(): void {
    this.displayLargeCalendar = window.innerWidth > 1000;
  }
}
