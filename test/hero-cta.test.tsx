import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HeroCTA from '../src/components/sections/HeroCTA';
import { PROFILE } from '../src/lib/zubair-profile';
import { SCHEDULE_GUIDE_STORAGE_KEY } from '../src/components/ui/ScheduleGuide';

vi.mock('framer-motion', () => {
  const passthrough =
    (tag: 'a' | 'button' | 'div' | 'span') =>
    function MotionPassthrough({
      animate: _animate,
      children,
      custom: _custom,
      exit: _exit,
      initial: _initial,
      transition: _transition,
      variants: _variants,
      whileHover: _whileHover,
      whileTap: _whileTap,
      ...props
    }: { children?: React.ReactNode; [key: string]: unknown }) {
      return React.createElement(tag, props as React.HTMLAttributes<HTMLElement>, children);
    };

  return {
    AnimatePresence: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    motion: {
      a: passthrough('a'),
      button: passthrough('button'),
      div: passthrough('div'),
      span: passthrough('span'),
    },
    useReducedMotion: () => true,
  };
});

describe('HeroCTA', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('opens the booking calendar in an in-app dialog', () => {
    const { getByRole, getByText, queryByRole } = render(<HeroCTA />);

    fireEvent.click(getByRole('button', { name: PROFILE.actions.schedule.label }));

    expect(getByRole('dialog', { name: PROFILE.actions.schedule.label })).toBeInTheDocument();
    expect(getByText(/schedule a call/i)).toBeInTheDocument();
    expect(getByRole('button', { name: /close scheduler/i })).toBeInTheDocument();
    expect(queryByRole('link', { name: PROFILE.actions.schedule.label })).not.toBeInTheDocument();
  });

  it('keeps only the intro video as an external hero link', () => {
    const { getByRole, queryByRole } = render(<HeroCTA />);

    expect(getByRole('link', { name: PROFILE.actions.introVideo.label })).toHaveAttribute(
      'href',
      PROFILE.actions.introVideo.url
    );
    expect(queryByRole('link', { name: /view my work/i })).not.toBeInTheDocument();
    expect(queryByRole('link', { name: /download cv/i })).not.toBeInTheDocument();
  });

  it('walks first-time visitors through the booking guide cards', () => {
    const { getByRole, getByText, queryByRole } = render(<HeroCTA />);

    fireEvent.click(getByRole('button', { name: PROFILE.actions.schedule.label }));

    expect(getByRole('region', { name: /how booking works/i })).toBeInTheDocument();
    expect(getByText('Pick a day')).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: 'Next' }));
    expect(getByText('Choose a time on the clock')).toBeInTheDocument();
    fireEvent.click(getByRole('button', { name: 'Next' }));
    expect(getByText('Add your details')).toBeInTheDocument();
    fireEvent.click(getByRole('button', { name: 'Next' }));
    expect(getByText('Get your Google Meet invite')).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: /got it/i }));
    expect(queryByRole('region', { name: /how booking works/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(SCHEDULE_GUIDE_STORAGE_KEY)).toBe('1');
  });

  it('skips the guide for returning visitors but lets them replay it', () => {
    window.localStorage.setItem(SCHEDULE_GUIDE_STORAGE_KEY, '1');
    const { getByRole, queryByRole } = render(<HeroCTA />);

    fireEvent.click(getByRole('button', { name: PROFILE.actions.schedule.label }));
    expect(queryByRole('region', { name: /how booking works/i })).not.toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: /how booking works/i }));
    expect(getByRole('region', { name: /how booking works/i })).toBeInTheDocument();
  });
});
