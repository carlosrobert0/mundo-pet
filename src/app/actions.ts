'use server';

import { prisma } from '@/lib/prisma';
import { calculatePeriod } from '@/utils';
import { revalidatePath } from 'next/cache';
import z from 'zod';
import bcrypt from 'bcryptjs';

const appointmentSchema = z.object({
  petId: z.string(),
  tutorId: z.string(),
  establishmentId: z.string(),
  description: z.string(),
  scheduleAt: z.date(),
});

const userSchema = z.object({
  name: z.string(),
  email: z.email(),
  phone: z.string(),
  password: z.string(),
  role: z.enum(['tutor', 'establishment'])
})

const petSchema = z.object({
  name: z.string(),
  breed: z.string(),
  sex: z.string(),
  age: z.number().min(0),
  ownerId: z.string(),
});

const appointmentWithPetSchema = z.object({
  appointment: appointmentSchema,
  pet: petSchema,
  isEdit: z.boolean().optional(),
  appointmentId: z.string().optional(),
});

type AppointmentData = z.infer<typeof appointmentSchema>;

type UserData = z.infer<typeof userSchema>;

type PetData = z.infer<typeof petSchema>;

type AppointmentWithPetData = z.infer<typeof appointmentWithPetSchema>;

export async function createAppointment(data: AppointmentData) {
  try {
    const parsedData = appointmentSchema.parse(data);

    const { scheduleAt } = parsedData;
    const hour = scheduleAt.getHours();

    const { isMorning, isAfternoon, isEvening } = calculatePeriod(hour);

    if (!isMorning && !isAfternoon && !isEvening) {
      return {
        error:
          'Agendamentos só podem ser feitos entre 9h e 12h, 13h e 18 ou 19h e 21h',
      };
    }

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        scheduleAt,
      },
    });

    if (existingAppointment) {
      return {
        error: 'Este horário já está reservado',
      };
    }

    await prisma.appointment.create({
      data: {
        ...parsedData,
      },
    });

    revalidatePath('/');
  } catch (error) {
    console.log(error);
    return {
      error: 'Erro ao criar o agendamento',
    };
  }
}

export async function updateAppointment(id: string, data: AppointmentData) {
  try {
    const parsedData = appointmentSchema.parse(data);

    const { scheduleAt } = parsedData;
    const hour = scheduleAt.getHours();

    const { isMorning, isAfternoon, isEvening } = calculatePeriod(hour);

    if (!isMorning && !isAfternoon && !isEvening) {
      return {
        error:
          'Agendamentos só podem ser feitos entre 9h e 12h, 13h e 18 ou 19h e 21h',
      };
    }

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        scheduleAt,
        id: {
          not: id,
        },
      },
    });

    if (existingAppointment) {
      return {
        error: 'Este horário já está reservado',
      };
    }

    await prisma.appointment.update({
      where: {
        id,
      },
      data: {
        ...parsedData,
      },
    });

    revalidatePath('/');
  } catch (error) {
    console.log(error);
    return {
      error: 'Erro ao atualizar o agendamento',
    };
  }
}

export async function deleteAppointment(id: string) {
  try {
    await prisma.appointment.delete({
      where: {
        id,
      },
    });

    revalidatePath('/');
  } catch (error) {
    console.log(error);

    return {
      error: 'Erro ao remover agendamento. Tente novamente.',
    };
  }
}

export async function createUser(data: UserData) {
  try {
    const parsedData = userSchema.parse(data);

    parsedData.password = await bcrypt.hash(parsedData.password, 10);

    const existingUser = await prisma.user.findFirst({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      return {
        error: 'Este email já existe.',
      };
    }

    await prisma.user.create({
      data: {
        ...parsedData,
      },
    });

    revalidatePath('/');
  } catch (error) {
    console.log(error);
    return {
      error: 'Erro ao criar o usuário',
    };
  }
}

export async function getAllEstablishments() {
  const establishments = await prisma.user.findMany({
    where: {
      role: 'establishment'
    },
    select: {
      id: true, 
      name: true,
    }
  });
  
  return establishments;
}

export async function getAllTutors() {
  const tutors = await prisma.user.findMany({
    where: {
      role: 'tutor'
    },
    select: {
      id: true, 
      name: true,
    }
  });
  
  return tutors;
}

export async function getAllPetsByTutor(tutorId: string) {
  const pets = await prisma.pet.findMany({
    where: {
      ownerId: tutorId,
    },
    select: {
      id: true, 
      name: true,
    }
  });
  
  return pets;
}

export async function createPet(data: PetData) {
  try {
    const parsedData = petSchema.parse(data);

    const pet = await prisma.pet.create({
      data: {
        ...parsedData,
      },
    });

    console.log(  'created pet', pet)

    revalidatePath('/');
    
    return pet;
  } catch (error) {
    console.log(error);
    return {
      error: 'Erro ao criar o pet',
    };
  }
}

export async function createAppointmentWithPet(data: AppointmentWithPetData) {
  try {
    const parsedAppointmentData = appointmentSchema.parse(data.appointment);
    const parsedPetData = petSchema.parse(data.pet);

    const { scheduleAt } = parsedAppointmentData;
    const hour = scheduleAt.getHours();

    const { isMorning, isAfternoon, isEvening } = calculatePeriod(hour);

    if (!isMorning && !isAfternoon && !isEvening) {
      return {
        error:
          'Agendamentos só podem ser feitos entre 9h e 12h, 13h e 18 ou 19h e 21h',
      };
    }

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        scheduleAt,
      },
    });

    if (existingAppointment) {
      return {
        error: 'Este horário já está reservado',
      };
    }

    const pet = await prisma.pet.create({
      data: {
        ...parsedPetData,
      },
    });

    console.log('created pet', pet);

    await prisma.appointment.create({
      data: {
        ...parsedAppointmentData,
        petId: pet.id,
      },
    });

    revalidatePath('/');
  } catch (error) {
    console.log(error);
    return {
      error: 'Erro ao criar o agendamento com o pet',
    };
  }
}