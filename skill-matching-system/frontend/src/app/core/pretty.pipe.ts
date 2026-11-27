import { Pipe, PipeTransform } from '@angular/core';

/** BENCH -> "Bench", PARTIALLY_AVAILABLE -> "Partially available". */
@Pipe({ name: 'pretty', standalone: true })
export class PrettyPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '-';
    }
    const text = value.replace(/_/g, ' ').toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
