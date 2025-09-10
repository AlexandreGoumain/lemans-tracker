import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json()
    const { pilote, role, stint, actions, pneus, meteo, tempsConducte, nbTours, tempsCumule, order } = body
    
    const forecast = await prisma.forecast.create({
      data: {
        raceId: id,
        pilote,
        role,
        stint,
        actions,
        pneus,
        meteo,
        tempsConducte,
        nbTours,
        tempsCumule,
        order: order || 0
      }
    })
    
    return NextResponse.json(forecast)
  } catch (error) {
    console.error('Error creating forecast:', error)
    return NextResponse.json({ error: 'Failed to create forecast' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json()
    const forecasts = body.forecasts
    
    // Mise à jour en lot des prévisions
    const updatePromises = forecasts.map((forecast: {
      id?: string;
      pilote: string;
      role: string;
      stint: number;
      actions: string;
      pneus: string;
      meteo: string;
      tempsConducte: number;
      nbTours: number;
      tempsCumule: number;
    }, index: number) => 
      prisma.forecast.upsert({
        where: { id: forecast.id || 'new' },
        update: {
          pilote: forecast.pilote,
          role: forecast.role,
          stint: forecast.stint,
          actions: forecast.actions,
          pneus: forecast.pneus,
          meteo: forecast.meteo,
          tempsConducte: forecast.tempsConducte,
          nbTours: forecast.nbTours,
          tempsCumule: forecast.tempsCumule,
          order: index
        },
        create: {
          raceId: id,
          pilote: forecast.pilote,
          role: forecast.role,
          stint: forecast.stint,
          actions: forecast.actions,
          pneus: forecast.pneus,
          meteo: forecast.meteo,
          tempsConducte: forecast.tempsConducte,
          nbTours: forecast.nbTours,
          tempsCumule: forecast.tempsCumule,
          order: index
        }
      })
    )
    
    const updatedForecasts = await Promise.all(updatePromises)
    return NextResponse.json(updatedForecasts)
  } catch (error) {
    console.error('Error updating forecasts:', error)
    return NextResponse.json({ error: 'Failed to update forecasts' }, { status: 500 })
  }
}