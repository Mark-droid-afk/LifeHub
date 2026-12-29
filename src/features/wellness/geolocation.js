export const here = () =>
  new Promise((ok, no) =>
    navigator.geolocation.getCurrentPosition(
      (p) => ok([p.coords.latitude, p.coords.longitude]),
      () => no(Error('Allow location access to use your position.')),
      { enableHighAccuracy: true, timeout: 10000 },
    ),
  )
