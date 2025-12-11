'use client'

import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Phone } from "lucide-react";
import Link from "next/link";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { toast } from "sonner";
import { createUser } from "@/app/actions";
import { IMaskInput } from 'react-imask';


const registerFormSchema = z.object({
  name: z.string(),
  email: z.email(),
  phone: z.string(),
  password: z.string(),
  confirmPassword: z.string(),
  role: z.enum(['tutor', 'establishment'])
});

type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const RegisterForm = () => {
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
  })

  const onSubmit = async (data: RegisterFormValues) => {
    console.log(data)
    if (data.confirmPassword !== data.password) return

    const newData = {...data, confirmPassword: undefined }
    
    const result = await createUser(newData)

    if (result?.error) {
      toast.error(result.error);
      return;
    }

    toast.success(
      'Usuário criado com sucesso!'
    );
    
    form.reset();
  };

  const ROLE_OPTIONS = [
    {
      id: 'tutor',
      name: 'Tutor'
    }, 
    {
      id: 'establishment',
      name: 'Estabelecimento'
    }
  ];

  return (
    <Form {...form}>
      <form className="space-y-4 w-72" onSubmit={form.handleSubmit(onSubmit)}>
        <h1 className="text-2xl font-semibold text-center text-content-primary">
          Criar conta
        </h1>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Nome
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Email
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Senha
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Confirme sua senha
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Tipo de conta
              </FormLabel>
              <FormControl>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-label-medium-size text-content-primary">
                Telefone
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Phone
                    className="absolute left-3 top-1/2 -translate-y-1/2 transform text-content-brand"
                    size={20}
                  />
                  <IMaskInput
                    placeholder="(99) 99999-9999"
                    mask="(00) 00000-0000"
                    className="pl-10 flex h-12 w-full rounded-md border border-border-primary bg-background-tertiary px-3 py-2 text-sm text-content-primary ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-content-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-border-brand disabled:cursor-not-allowed disabled:opacity-50 hover:border-border-secondary focus:border-border-brand focus-visible:border-border-brand aria-invalid:ring-destructive/20 aria-invalid:border-destructive"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="w-full flex flex-col items-center justify-center">
          <Button 
            variant="brand"
            size="lg"
            type="submit" 
            disabled={form.formState.isSubmitting}
            onClick={form.handleSubmit(onSubmit)}
          >
            {form.formState.isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Registrar
          </Button>
          <Link href="/register">
            <span>já tem uma conta ?</span>
            <Button variant="link" size="lg">
              Entrar
            </Button> 
          </Link>
        </div>
      </form>
    </Form>
  );
}