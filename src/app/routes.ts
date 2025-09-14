import { Routes } from "@angular/router";
import { GameOfLifeComponent } from "./game-of-life/game-of-life.component";

const routeConfig: Routes = [
    {
        path: '',
        component: GameOfLifeComponent,
        title: 'Game of Life Page'
    },
];
export default routeConfig;
