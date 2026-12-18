import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import Sortable, { SortableEvent } from 'sortablejs';

interface Account {
  id: number;
  name: string;
  number: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  @ViewChild('selectedList') private selectedListElement!: ElementRef<HTMLDivElement>;
  @ViewChild('availableList') private availableListElement!: ElementRef<HTMLDivElement>;

  private selectedAccountsSortable?: Sortable;
  private availableAccountsSortable?: Sortable;

  readonly maxSelectedAccounts = 2;

  selectedAccounts: Account[] = [
    {
      id: 1,
      name: 'Card 1',
      number: '10-1235-01',
    },
    {
      id: 2,
      name: 'Card 2',
      number: '10-1235-02',
    }
  ];

  availableAccounts: Account[] = [
    {
      id: 3,
      name: 'Card 3',
      number: '10-1235-03',
    },
    {
      id: 4,
      name: 'Card 4',
      number: '10-1235-04',
    },
    {
      id: 5,
      name: 'Card 5',
      number: '10-1235-05',
    }
  ];

  constructor(private readonly changeDetector: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.initializeSortable();
  }

  initializeSortable(): void {
    const sharedGroup = 'accounts';
    const onEnd = (event: SortableEvent) => this.moveAccount(event);

    this.selectedAccountsSortable = Sortable.create(this.selectedListElement.nativeElement, {
      group: {
        name: sharedGroup,
        pull: true,
        put: (to) => this.selectedAccounts.length < this.maxSelectedAccounts,
      },
      animation: 150,
      onEnd,
      ghostClass: "sortable-ghost",
      chosenClass: "sortable-chosen",
    });

    this.availableAccountsSortable = Sortable.create(this.availableListElement.nativeElement, {
      group: {
        name: sharedGroup,
        pull: true,
        put: true,
      },
      animation: 150,
      onEnd,
      ghostClass: "sortable-ghost",
      chosenClass: "sortable-chosen",
    });
  }

  private moveAccount(event: SortableEvent): void {
    console.log('SortableJS event:', event);
    console.log('Selected accounts:', this.selectedAccounts);

    if (event.oldIndex === undefined || event.newIndex === undefined) {
      throw new Error('SortableJS returned an invalid account index.');
    }

    const source = this.getAccounts(event.from);
    const target = this.getAccounts(event.to);

    if (!source || !target) {
      throw new Error('SortableJS returned an unknown account list.');
    }

    const [account] = source.splice(event.oldIndex, 1);
    
    if (!account) {
      throw new Error(`No account found at index ${event.oldIndex}.`);
    }

    target.splice(event.newIndex, 0, account);
    this.changeDetector.markForCheck();
  }

  private getAccounts(element: HTMLElement): Account[] | null {
    if (element === this.selectedListElement.nativeElement) {
      return this.selectedAccounts;
    }

    if (element === this.availableListElement.nativeElement) {
      return this.availableAccounts;
    }

    return null;
  }

  ngOnDestroy(): void {
    this.selectedAccountsSortable?.destroy();
    this.availableAccountsSortable?.destroy();
  }
}
