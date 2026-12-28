import { Component, type ReactNode } from 'react'

/** Shows the fallback if the 3D scene fails for any reason, so the figures are never lost. */
export class SafeScene extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
