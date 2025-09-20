import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: "app-game-of-life",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="controls">
        <button
          (click)="toggleGame()"
          [class]="isRunning ? 'stop-btn' : 'start-btn'"
        >
          {{ isRunning ? "STOP" : "START" }}
        </button>
        <button (click)="resetGame()" class="reset-btn">RESET</button>
        <button (click)="stepOnce()" [disabled]="isRunning" class="step-btn">
          STEP ONCE
        </button>
        <button (click)="addGlider()" [disabled]="isRunning" class="glider-btn">
          ADD GLIDER
        </button>
        <button (click)="togglePredictions()" class="predictions-btn">
          {{ showPredictions ? 'HIDE' : 'SHOW' }} PREDICTIONS
        </button>
      </div>
      
      <!-- Legend for predictions -->
      <div class="legend" *ngIf="showPredictions">
        <div class="legend-item">
          <div class="legend-cell living"></div>
          <span>Living Cell</span>
        </div>
        <div class="legend-item">
          <div class="legend-cell dying"></div>
          <span>Will Die Next Gen</span>
        </div>
        <div class="legend-item">
          <div class="legend-cell born"></div>
          <span>Will Be Born Next Gen</span>
        </div>
        <div class="legend-item">
          <div class="legend-cell dead"></div>
          <span>Dead Cell</span>
        </div>
      </div>
      
      <div class="control-and-display">
        <div class="info">
          <p>
            <strong>Generation: {{ generation }}</strong>
          </p>
          <p>
            <strong>Living Cells: {{ getLivingCellsCount() }}</strong>
          </p>
          <p>
            <strong>Speed: {{ speed }}ms per generation</strong>
          </p>
          <button (click)="changeSpeed()" class="speed-btn">
            Change Speed
          </button>
          <div class="grid-size-control">
            <label for="gridSize"><strong>Grid Size:</strong></label>
            <input
              id="gridSize"
              type="number"
              [(ngModel)]="newGridSize"
              [disabled]="isRunning"
              min="10"
              max="100"
              class="grid-size-input"
            />
            <button 
              (click)="updateGridSize()" 
              [disabled]="isRunning || newGridSize === gridSize"
              class="apply-btn"
            >
              Apply
            </button>
          </div>
        </div>
        <div class="grid-container">
          <div class="grid" [style.grid-template-columns]="'repeat(' + gridSize + ', 1fr)'">
            <div
              *ngFor="let cell of flatGrid; let i = index"
              class="cell"
              [class.alive]="cell && (!showPredictions || getCellPrediction(i) === 'survive')"
              [class.dying]="cell && showPredictions && getCellPrediction(i) === 'die'"
              [class.born]="!cell && showPredictions && getCellPrediction(i) === 'born'"
              [class.dead]="!cell && (!showPredictions || getCellPrediction(i) === 'stay_dead')"
              [attr.data-index]="i"
              (click)="toggleCell(i)"
            ></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ["./game-of-life.component.css"],
})
export class GameOfLifeComponent implements OnInit, OnDestroy {
  gridSize = 25;
  newGridSize = 25;
  grid: boolean[][] = [];
  flatGrid: boolean[] = [];
  isRunning = false;
  generation = 0;
  speed = 200;
  showPredictions = false;
  private gameTimer: any;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    console.log("🎮 Conway's Game initializing...");
    this.initializeWithPattern();
  }

  ngOnDestroy(): void {
    this.stopGame();
  }

  initializeWithPattern(): void {
    this.grid = Array(this.gridSize)
      .fill(null)
      .map(() => Array(this.gridSize).fill(false));

    const centerX = Math.floor(this.gridSize / 2);
    const centerY = Math.floor(this.gridSize / 2);

    this.grid[centerX][centerY] = true;
    this.grid[centerX - 1][centerY] = true;
    this.grid[centerX + 1][centerY] = true;
    this.grid[centerX + 1][centerY + 1] = true;
    this.grid[centerX][centerY - 1] = true;

    this.updateFlatGrid();
    this.generation = 0;
    console.log(
      "📊 Initial pattern created with",
      this.getLivingCellsCount(),
      "living cells on a",
      this.gridSize + "x" + this.gridSize,
      "grid"
    );
  }

  private updateFlatGrid(): void {
    this.flatGrid = this.grid.flat();
    this.cdr.detectChanges();
  }

  updateGridSize(): void {
    if (this.isRunning) return;

    if (this.newGridSize < 10) this.newGridSize = 10;
    if (this.newGridSize > 100) this.newGridSize = 100;

    this.gridSize = this.newGridSize;
    console.log("Test Grid size changed to:", this.gridSize + "x" + this.gridSize);

    this.initializeWithPattern();
  }

  getLivingCellsCount(): number {
    return this.flatGrid.filter((cell) => cell).length;
  }

  private countNeighbors(x: number, y: number): number {
    let count = 0;

    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;

        const newX = x + i;
        const newY = y + j;

        if (
          newX >= 0 &&
          newX < this.gridSize &&
          newY >= 0 &&
          newY < this.gridSize
        ) {
          if (this.grid[newX][newY]) count++;
        }
      }
    }

    return count;
  }

  getCellPrediction(flatIndex: number): 'survive' | 'die' | 'born' | 'stay_dead' {
    const x = Math.floor(flatIndex / this.gridSize);
    const y = flatIndex % this.gridSize;
    const neighbors = this.countNeighbors(x, y);
    const currentCell = this.grid[x][y];
    
    if (currentCell) {
      return neighbors === 2 || neighbors === 3 ? 'survive' : 'die';
    } else {
      return neighbors === 3 ? 'born' : 'stay_dead';
    }
  }

  private nextGeneration(): void {
    const newGrid: boolean[][] = Array(this.gridSize)
      .fill(null)
      .map(() => Array(this.gridSize).fill(false));

    let changes = 0;

    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        const neighbors = this.countNeighbors(x, y);
        const isAlive = this.grid[x][y];
        let newState = false;

        if (isAlive) {
          newState = neighbors === 2 || neighbors === 3;
        } else {
          newState = neighbors === 3;
        }

        newGrid[x][y] = newState;

        if (newState !== isAlive) {
          changes++;
        }
      }
    }

    this.grid = newGrid;
    this.updateFlatGrid();
    this.generation++;

    console.log(
      `🔄 Generation ${
        this.generation
      }: ${changes} cells changed, ${this.getLivingCellsCount()} alive`
    );

    if (changes === 0 && this.getLivingCellsCount() === 0) {
      console.log("⚡ All cells died! Adding new random cells...");
      this.addRandomCells();
    }
  }

  private addRandomCells(): void {
    const randomCells = Math.min(8, Math.floor(this.gridSize * this.gridSize * 0.05));
    for (let i = 0; i < randomCells; i++) {
      const x = Math.floor(Math.random() * this.gridSize);
      const y = Math.floor(Math.random() * this.gridSize);
      this.grid[x][y] = true;
    }
    this.updateFlatGrid();
  }

  toggleGame(): void {
    console.log("🎯 Toggle game clicked, running:", this.isRunning);

    if (this.isRunning) {
      this.stopGame();
    } else {
      this.startGame();
    }
  }

  private startGame(): void {
    this.isRunning = true;
    console.log("▶️ Game started");
    this.gameLoop();
  }

  private stopGame(): void {
    this.isRunning = false;
    if (this.gameTimer) {
      clearTimeout(this.gameTimer);
    }
    console.log("⏸️ Game stopped");
  }

  private gameLoop(): void {
    if (!this.isRunning) return;

    this.nextGeneration();

    this.gameTimer = setTimeout(() => {
      this.gameLoop();
    }, this.speed);
  }

  stepOnce(): void {
    console.log("👆 Step once clicked");
    this.nextGeneration();
  }

  resetGame(): void {
    console.log("🔄 Reset clicked");
    this.stopGame();
    this.initializeWithPattern();
  }

  togglePredictions(): void {
    this.showPredictions = !this.showPredictions;
    console.log("👁️ Predictions toggled:", this.showPredictions);
  }

  changeSpeed(): void {
    const speeds = [25, 50, 100, 200];
    const currentIndex = speeds.indexOf(this.speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    this.speed = speeds[nextIndex];
    console.log("⚡ Speed changed to:", this.speed + "ms");
  }

  toggleCell(flatIndex: number): void {
    if (this.isRunning) return;

    const x = Math.floor(flatIndex / this.gridSize);
    const y = flatIndex % this.gridSize;

    this.grid[x][y] = !this.grid[x][y];
    this.updateFlatGrid();

    console.log(`🎯 Cell (${x}, ${y}) toggled to:`, this.grid[x][y]);
  }

  addGlider(): void {
    if (this.isRunning) return;

    this.grid = Array(this.gridSize)
      .fill(null)
      .map(() => Array(this.gridSize).fill(false));

    const startX = Math.min(2, this.gridSize - 3);
    const startY = Math.min(2, this.gridSize - 3);

    if (startX >= 0 && startY >= 0 && startX + 2 < this.gridSize && startY + 2 < this.gridSize) {
      this.grid[startX][startY + 1] = true;
      this.grid[startX + 1][startY + 2] = true;
      this.grid[startX + 2][startY] = true;
      this.grid[startX + 2][startY + 1] = true;
      this.grid[startX + 2][startY + 2] = true;
    }

    this.updateFlatGrid();
    this.generation = 0;

    console.log("🚀 Glider pattern added! Click START to see it move!");
  }
}