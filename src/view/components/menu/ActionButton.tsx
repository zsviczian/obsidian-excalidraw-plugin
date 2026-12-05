import * as React from "react";
import { Notice } from "obsidian";
import { observePointerPress } from "../../../utils/pointerPress";

type ButtonProps = {
  title: string;
  action: (event: React.MouseEvent<HTMLButtonElement>) => void;
  longpress?: (event: React.PointerEvent<HTMLButtonElement>) => void;
  icon: React.JSX.Element;
};

export class ActionButton extends React.Component<ButtonProps> {
  private cancelPress: (() => void) | null = null;
  private suppressPointerClick = false;

  componentWillUnmount(): void {
    this.cancelPress?.();
  }

  private onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;

    this.cancelPress?.();
    this.suppressPointerClick = false;
    const button = event.currentTarget;
    const isVisible = () => button.isConnected && button.getClientRects().length > 0;
    const tooltip = window.setTimeout(() => {
      this.suppressPointerClick = true;
      if (isVisible()) new Notice(this.props.title, 3000);
    }, 400);
    const hold = window.setTimeout(() => {
      this.cancelPress?.();
      if (!isVisible()) return;
      if (this.props.longpress) this.props.longpress(event);
      else new Notice("Cannot pin this action", 3000);
    }, 1500);
    this.cancelPress = observePointerPress(button, event.nativeEvent, canceled => {
      window.clearTimeout(tooltip);
      window.clearTimeout(hold);
      this.suppressPointerClick ||= canceled;
      this.cancelPress = null;
    });
  };

  private onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0 && this.suppressPointerClick) return;
    this.props.action(event);
  };

  render() {
    return (
      <button
        className="ToolIcon_type_button ToolIcon_size_small ToolIcon_type_button--show ToolIcon"
        title={this.props.title}
        onClick={this.onClick}
        onPointerDown={this.onPointerDown}
      >
        <div className="ToolIcon__icon" aria-hidden="true">
          {this.props.icon}
        </div>
      </button>
    );
  }
}
