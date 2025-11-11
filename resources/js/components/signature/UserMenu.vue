<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <button
        class="text-white hover:text-white/90 text-sm transition-all duration-200 font-medium px-3 py-1.5 rounded-md hover:bg-white/10 flex items-center gap-2 cursor-pointer"
      >
        <Avatar class="h-8 w-8 overflow-hidden rounded-full border-2 border-white/20">
          <AvatarImage v-if="user.avatar" :src="user.avatar" :alt="user.name" />
          <AvatarFallback class="rounded-full bg-white/20 text-white text-xs font-semibold">
            {{ getInitials(user.name) }}
          </AvatarFallback>
        </Avatar>
        <span class="hidden sm:inline">{{ user.name || user.email?.split('@')[0] || 'User' }}</span>
        <ChevronDown :size="16" class="hidden sm:inline" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-56">
      <UserMenuContent :user="user" />
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import UserMenuContent from '@/components/UserMenuContent.vue'
import { useInitials } from '@/composables/useInitials'
import type { User } from '@/types'
import { ChevronDown } from 'lucide-vue-next'

interface Props {
  user: User
}

defineProps<Props>()

const { getInitials } = useInitials()
</script>

