import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const races = await prisma.race.findMany({
      include: {
        forecasts: {
          orderBy: { order: 'asc' }
        },
        liveData: true,
        pilots: true
      },
      orderBy: { createdAt: 'desc' }
    })
    
    return NextResponse.json(races)
  } catch (error) {
    console.error('Error fetching races:', error)
    return NextResponse.json({ error: 'Failed to fetch races' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, trackName, weather, teamName } = body
    
    const race = await prisma.race.create({
      data: {
        name,
        trackName,
        weather,
        teamName,
        pilots: {
          create: [
            {
              name: 'Pilote 1',
              category: 'Pro',
              isActive: true
            },
            {
              name: 'Pilote 2', 
              category: 'Am',
              isActive: true
            },
            {
              name: 'Pilote 3',
              category: 'Pro',
              isActive: true
            }
          ]
        },
        forecasts: {
          create: [
            {
              pilote: 'Pilote 1',
              role: 'Qualification',
              stint: 1,
              actions: 'Ravitaillement + Pneus',
              pneus: 'Neufs',
              meteo: 'Sec',
              tempsConducte: 45,
              nbTours: 18,
              tempsCumule: 45,
              order: 1
            },
            {
              pilote: 'Pilote 2',
              role: 'Relais 1',
              stint: 2,
              actions: 'Ravitaillement',
              pneus: 'Usés',
              meteo: 'Variable',
              tempsConducte: 60,
              nbTours: 24,
              tempsCumule: 105,
              order: 2
            }
          ]
        },
        liveData: {
          create: [
            {
              pilote: 'Pilote 1',
              position: 1,
              tour: 0,
              toursAvecTrain: 0,
              tempsPiste: '0:00',
              carburant: 100,
              status: 'Aux stands'
            }
          ]
        }
      },
      include: {
        forecasts: true,
        liveData: true,
        pilots: true
      }
    })
    
    return NextResponse.json(race)
  } catch (error) {
    console.error('Error creating race:', error)
    return NextResponse.json({ error: 'Failed to create race' }, { status: 500 })
  }
}