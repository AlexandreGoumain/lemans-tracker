import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json()
    const liveData = body.liveData
    
    // Mise à jour en lot des données temps réel
    const updatePromises = liveData.map((data: {
      id?: string;
      pilote: string;
      position: number;
      tour: number;
      toursAvecTrain?: number;
      trainActuel: string;
      tempsPiste: string;
      carburant?: number;
      status: string;
      dernierChangemt: string;
      etatPneus?: number;
    }) => 
      prisma.liveData.upsert({
        where: { id: data.id || 'new' },
        update: {
          pilote: data.pilote,
          position: data.position,
          tour: data.tour,
          toursAvecTrain: data.toursAvecTrain || 0,
          trainActuel: data.trainActuel,
          tempsPiste: data.tempsPiste,
          carburant: data.carburant,
          status: data.status,
          dernierChangemt: data.dernierChangemt
        },
        create: {
          raceId: id,
          pilote: data.pilote,
          position: data.position,
          tour: data.tour,
          toursAvecTrain: data.toursAvecTrain || 0,
          trainActuel: data.trainActuel,
          tempsPiste: data.tempsPiste,
          carburant: data.carburant,
          status: data.status,
          dernierChangemt: data.dernierChangemt
        }
      })
    )
    
    const updatedLiveData = await Promise.all(updatePromises)
    return NextResponse.json(updatedLiveData)
  } catch (error) {
    console.error('Error updating live data:', error)
    return NextResponse.json({ error: 'Failed to update live data' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json()
    const { pilote, position, tour, toursAvecTrain, trainActuel, tempsPiste, carburant, status, dernierChangemt } = body
    
    const liveData = await prisma.liveData.create({
      data: {
        raceId: id,
        pilote,
        position,
        tour,
        toursAvecTrain: toursAvecTrain || 0,
        trainActuel,
        tempsPiste,
        carburant,
        status,
        dernierChangemt
      }
    })
    
    return NextResponse.json(liveData)
  } catch (error) {
    console.error('Error creating live data:', error)
    return NextResponse.json({ error: 'Failed to create live data' }, { status: 500 })
  }
}