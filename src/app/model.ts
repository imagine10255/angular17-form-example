import {FormControl, FormGroup} from "@angular/forms";

export interface Form1 {
  personal: FormGroup<{
    name: FormControl<string>
    birthday: FormControl<string>
  }>,
  contact: FormGroup<{
    email: FormControl<string>,
    phone: FormControl<number>
  }>
}
