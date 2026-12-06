/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useId } from 'react'

export function ChromeBrandIcon(props: { className?: string }) {
  const uid = useId()
  const redId = `${uid}-r`
  const yellowId = `${uid}-y`
  const greenId = `${uid}-g`
  return (
    <svg
      className={props.className}
      viewBox='0 0 48 48'
      aria-hidden='true'
      focusable='false'
    >
      <defs>
        <linearGradient
          id={redId}
          x1='3.217'
          y1='15'
          x2='44.781'
          y2='15'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#D93025' />
          <stop offset='1' stopColor='#EA4335' />
        </linearGradient>
        <linearGradient
          id={yellowId}
          x1='20.722'
          y1='47.679'
          x2='41.504'
          y2='11.684'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#FCC934' />
          <stop offset='1' stopColor='#FBBC04' />
        </linearGradient>
        <linearGradient
          id={greenId}
          x1='26.598'
          y1='46.501'
          x2='5.816'
          y2='10.506'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#1E8E3E' />
          <stop offset='1' stopColor='#34A853' />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${greenId})`}
        d='M24,44c-11.046,0-20-8.954-20-20c0-3.719,1.015-7.202,2.783-10.184L15.34,28.64C16.968,31.463,20.241,33.5,24,33.5c1.553,0,3.02-0.351,4.331-0.977L21.92,43.893C22.604,43.963,23.298,44,24,44z'
      />
      <path
        fill={`url(#${yellowId})`}
        d='M24,14.5c5.247,0,9.5,4.253,9.5,9.5c0,1.766-0.483,3.419-1.324,4.836L21.92,43.893C22.604,43.963,23.298,44,24,44c11.046,0,20-8.954,20-20c0-3.449-0.873-6.694-2.411-9.526L24,14.5z'
      />
      <path
        fill={`url(#${redId})`}
        d='M41.589,14.474C38.187,8.221,31.59,4,24,4C16.827,4,10.535,7.781,6.783,13.816l8.557,14.824C14.799,27.259,14.5,25.665,14.5,24c0-5.247,4.253-9.5,9.5-9.5H41.589z'
      />
      <circle cx='24' cy='24' r='10' fill='#FFFFFF' />
      <circle cx='24' cy='24' r='8' fill='#1A73E8' />
    </svg>
  )
}

export function EdgeBrandIcon(props: { className?: string }) {
  const uid = useId()
  const deepId = `${uid}-d`
  const shadowId = `${uid}-s`
  const midId = `${uid}-m`
  const topId = `${uid}-t`
  return (
    <svg
      className={props.className}
      viewBox='0 0 48 48'
      aria-hidden='true'
      focusable='false'
    >
      <defs>
        <linearGradient
          id={deepId}
          x1='11.5'
          y1='36.5'
          x2='40.5'
          y2='36.5'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#0C59A4' />
          <stop offset='1' stopColor='#114A8B' />
        </linearGradient>
        <radialGradient
          id={shadowId}
          cx='29.3'
          cy='36.8'
          r='15.8'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0.72' stopColor='#000000' stopOpacity='0' />
          <stop offset='0.95' stopColor='#000000' stopOpacity='0.35' />
          <stop offset='1' stopColor='#000000' stopOpacity='0.5' />
        </radialGradient>
        <linearGradient
          id={midId}
          x1='25.5'
          y1='22.5'
          x2='11'
          y2='41'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#1B9DE2' />
          <stop offset='0.5' stopColor='#0F78D4' />
          <stop offset='1' stopColor='#0C59A4' />
        </linearGradient>
        <radialGradient
          id={topId}
          cx='14.5'
          cy='11'
          r='32'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#69E56E' />
          <stop offset='0.45' stopColor='#2BC7D9' />
          <stop offset='0.82' stopColor='#1B9DE2' />
          <stop offset='1' stopColor='#0078D4' />
        </radialGradient>
      </defs>
      <path
        fill={`url(#${deepId})`}
        d='M40.7,34.4c-1.5,0.8-3.3,1.2-5.1,1.2c-6.3,0-11.8-4.3-11.8-10.3c0-1.6,0.7-3.1,1.9-4.1c-4.7,0.2-8.7,3.9-8.7,8.7c0,0.4,0,0.8,0.1,1.2c0.8,6.7,6.5,11.9,13.4,11.9c4.7,0,9.1-2.1,12.1-5.8C42.9,36.6,41.9,33.7,40.7,34.4z'
      />
      <path
        fill={`url(#${shadowId})`}
        d='M40.7,34.4c-1.5,0.8-3.3,1.2-5.1,1.2c-6.3,0-11.8-4.3-11.8-10.3c0-1.6,0.7-3.1,1.9-4.1c-4.7,0.2-8.7,3.9-8.7,8.7c0,0.4,0,0.8,0.1,1.2c0.8,6.7,6.5,11.9,13.4,11.9c4.7,0,9.1-2.1,12.1-5.8C42.9,36.6,41.9,33.7,40.7,34.4z'
      />
      <path
        fill={`url(#${midId})`}
        d='M23.5,43.9c-8.3-0.3-15.4-6.2-17.1-14.3c-0.3-1.4-0.4-2.8-0.4-4.2c0-7.7,4.9-14.6,12.1-17.2c-3.9,3.5-5.6,8.7-4.4,13.9c1.2,5.3,5.4,9.8,10.7,11.4c3.5,1.1,7.3,1.1,10.9,0.2c-3.1,3.5-6.9,6.6-11.8,10.2z'
        opacity='0.95'
      />
      <path
        fill={`url(#${midId})`}
        d='M20.2,13.2c-5.8,3.2-9.5,9.4-9.2,16.1c0.3,6.4,4.2,11.9,9.9,14.3C11.3,42.3,4,34,4,24c0-5.4,2.1-10.3,5.6-13.9C12.5,7.1,16.2,10.4,20.2,13.2z'
      />
      <path
        fill={`url(#${topId})`}
        d='M42.8,26.6c-0.8,2.7-3.4,4.4-6.3,4.4c-3.5,0-6.5-2.1-7.8-5.1c-0.3-0.7-0.1-1.6,0.5-2.1c1.1-0.9,2.7-2.4,2.7-4.5c0-3.1-2.7-5.9-7.1-5.9c-5.7,0-10.7,4.4-11.4,10.1c-0.9-7.7,4.1-15,11.6-16.8c2-0.5,4.1-0.7,6.2-0.5C38.7,7.2,44,13.5,44,21.2C44,23.1,43.6,24.9,42.8,26.6z'
      />
    </svg>
  )
}

export function FirefoxBrandIcon(props: { className?: string }) {
  const uid = useId()
  const flameId = `${uid}-f`
  const globeId = `${uid}-g`
  const tailId = `${uid}-t`
  return (
    <svg
      className={props.className}
      viewBox='0 0 48 48'
      aria-hidden='true'
      focusable='false'
    >
      <defs>
        <radialGradient
          id={globeId}
          cx='26'
          cy='22'
          r='14'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#60A5FA' />
          <stop offset='0.55' stopColor='#4F46E5' />
          <stop offset='1' stopColor='#312E81' />
        </radialGradient>
        <linearGradient
          id={flameId}
          x1='39'
          y1='7'
          x2='10'
          y2='41'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#FDE047' />
          <stop offset='0.45' stopColor='#FB923C' />
          <stop offset='1' stopColor='#EA580C' />
        </linearGradient>
        <linearGradient
          id={tailId}
          x1='14'
          y1='12'
          x2='36'
          y2='42'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#FB7185' />
          <stop offset='1' stopColor='#C026D3' />
        </linearGradient>
      </defs>
      <circle cx='24' cy='25' r='11.5' fill={`url(#${globeId})`} />
      <path
        fill={`url(#${tailId})`}
        d='M41.7,18.2c-1.1-3.1-3.4-5.7-5.9-7.1c1.4,2.3,2,5.1,1.6,7.9c0,0-1.4-3-4.6-4.2c1.2,2.5,1.2,5.5-0.1,7.7c-1.5,2.5-4.3,4.3-7.6,4.6c-4.7,0.4-8.8-2.9-9.4-7.5c-0.3-2.5,0.5-4.8,2-6.6c-2.2,0.5-4.5,1.9-5.9,3.7C8.4,21.1,6.5,26.8,8.5,32.7c2.7,8.2,11.1,12.8,19.5,11c8.6-1.9,14.5-9.8,14.1-18.8C42,22.5,42.5,20.3,41.7,18.2z'
      />
      <path
        fill={`url(#${flameId})`}
        d='M35.8,11.1c-1.2-2.6-3.4-4.7-6-5.8c0.9,2.1,0.9,4.5-0.1,6.5c-1.7-1.6-4-2.5-6.6-2.4c-6.6,0.3-11.8,5.8-12.5,12.2c-0.8,7.9,4.7,15.2,12.5,16.5c7.9,1.3,15.4-3.7,17.2-11.5c1-4.3,0.1-8.7-2-12.3C37.4,13.1,36.6,12.1,35.8,11.1z M25.1,34.4c-4.8,0.4-9-3.1-9.5-7.9c-0.4-4.2,2.2-8.1,6.1-9.2c-1.2,1.6-1.5,3.8-0.7,5.7c0.9,2.2,3.1,3.5,5.5,3.4c2.8-0.1,5.2,1.9,5.4,4.7C32.1,32.9,28.8,34.1,25.1,34.4z'
      />
    </svg>
  )
}
