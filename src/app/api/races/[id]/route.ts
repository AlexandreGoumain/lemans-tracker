import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const race = await prisma.race.findUnique({
      where: { id },
      include: {
        forecasts: {
          orderBy: { order: 'asc' }
        },
        liveData: true,
        pilots: true
      }
    })
    
    if (!race) {
      return NextResponse.json({ error: 'Race not found' }, { status: 404 })
    }
    
    return NextResponse.json(race)
  } catch (error) {
    console.error('Error fetching race:', error)
    return NextResponse.json({ error: 'Failed to fetch race' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json()
    const { name, trackName, weather, teamName, isActive, startTime } = body
    
    const race = await prisma.race.update({
      where: { id },
      data: {
        name,
        trackName,
        weather,
        teamName,
        isActive,
        startTime: startTime ? new Date(startTime) : undefined
      },
      include: {
        forecasts: true,
        liveData: true,
        pilots: true
      }
    })
    
    return NextResponse.json(race)
  } catch (error) {
    console.error('Error updating race:', error)
    return NextResponse.json({ error: 'Failed to update race' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.race.delete({
      where: { id }
    })
    
    return NextResponse.json({ message: 'Race deleted successfully' })
  } catch (error) {
    console.error('Error deleting race:', error)
    return NextResponse.json({ error: 'Failed to delete race' }, { status: 500 })
  }
}