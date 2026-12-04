namespace MenuPositionEnum {
  // The side of the screen the main menu sits on.
  export enum Position {
    LEFT = "LEFT",
    RIGHT = "RIGHT",
    TOP = "TOP",
    BOTTOM = "BOTTOM",
  }

  export const PositionLabels = {
    [Position.LEFT]: "settings.menuLeft",
    [Position.RIGHT]: "settings.menuRight",
    [Position.TOP]: "settings.menuTop",
    [Position.BOTTOM]: "settings.menuBottom",
  };

  export const DEFAULT_POSITION: Position = Position.LEFT;

  export const isHorizontal = (position: Position): boolean =>
    position === Position.TOP || position === Position.BOTTOM;
}

export default MenuPositionEnum;
