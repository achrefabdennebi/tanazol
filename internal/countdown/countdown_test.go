package countdown

import (
	"testing"
	"time"
)

func newFake() (*Countdown, *time.Time) {
	t := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	return NewWithClock(func() time.Time { return t }), &t
}

func TestFinishesOnce(t *testing.T) {
	c, now := newFake()
	if err := c.Start(1, 0, 0); err != nil {
		t.Fatal(err)
	}
	*now = now.Add(59 * time.Minute)
	if s, done := c.Tick(); done || s.RemainingSeconds != 60 {
		t.Fatalf("got %+v %v", s, done)
	}
	*now = now.Add(2 * time.Minute)
	if s, done := c.Tick(); !done || s.Status != Finished || s.RemainingSeconds != 0 {
		t.Fatalf("got %+v %v", s, done)
	}
	if _, done := c.Tick(); done {
		t.Fatal("finished twice")
	}
}

func TestPauseResume(t *testing.T) {
	c, now := newFake()
	_ = c.Start(1, 0, 0)
	*now = now.Add(15 * time.Minute)
	c.Pause()
	*now = now.Add(5 * time.Hour)
	if s, done := c.Tick(); done || s.RemainingSeconds != 45*60 {
		t.Fatalf("got %+v %v", s, done)
	}
	c.Resume()
	*now = now.Add(45 * time.Minute)
	if _, done := c.Tick(); !done {
		t.Fatal("not finished")
	}
}

func TestRejectsBadDurations(t *testing.T) {
	c, _ := newFake()
	for _, d := range [][3]int{{0, 0, 0}, {-1, 0, 0}, {1, -1, 0}, {1, 0, -1}, {100, 0, 0}, {0, 60, 0}, {0, 0, 60}} {
		if c.Start(d[0], d[1], d[2]) == nil {
			t.Errorf("accepted %v", d)
		}
	}
}

func TestTotalStaysFixedUntilReset(t *testing.T) {
	c, now := newFake()
	check := func(step string, want int) {
		t.Helper()
		if s, _ := c.Tick(); s.TotalSeconds != want {
			t.Fatalf("%s: got %+v, want total %d", step, s, want)
		}
	}
	check("idle", 0)
	_ = c.Start(1, 0, 0)
	*now = now.Add(15 * time.Minute)
	check("running", 3600)
	c.Pause()
	check("paused", 3600)
	c.Resume()
	*now = now.Add(time.Hour)
	check("finished", 3600)
	c.Reset()
	check("reset", 0)
}

func TestStartAddsHoursMinutesSeconds(t *testing.T) {
	c, _ := newFake()
	for _, tc := range []struct{ h, m, s, want int }{
		{1, 2, 3, 3723}, {0, 0, 1, 1}, {0, 5, 0, 300}, {99, 59, 59, 359999},
	} {
		if err := c.Start(tc.h, tc.m, tc.s); err != nil {
			t.Fatal(err)
		}
		if s, _ := c.Tick(); s.RemainingSeconds != tc.want {
			t.Errorf("%+v: got %d", tc, s.RemainingSeconds)
		}
	}
}
