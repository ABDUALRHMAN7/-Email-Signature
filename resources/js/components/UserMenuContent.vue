<script setup lang="ts">
import UserInfo from '@/components/UserInfo.vue';
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { logout } from '@/routes';
import type { User } from '@/types';
import { computed } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { LogOut, Shield } from 'lucide-vue-next';
import { useTranslations } from '@/composables/useTranslations';

interface Props {
    user: User;
}

const props = defineProps<Props>();
const page = usePage();
const { t } = useTranslations();
const isSuperadmin = computed(() => (page.props.auth as { user?: { is_superadmin?: boolean } })?.user?.is_superadmin);

const handleLogout = () => {
    router.flushAll();
};
</script>

<template>
    <DropdownMenuLabel class="p-0 font-normal">
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <UserInfo :user="user" :show-email="true" />
        </div>
    </DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
        <DropdownMenuItem v-if="isSuperadmin" :as-child="true">
            <Link class="block w-full" href="/admin/signatures" prefetch as="button">
                <Shield class="mr-2 h-4 w-4" />
                Admin Dashboard
            </Link>
        </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem :as-child="true">
        <Link
            class="block w-full"
            :href="logout()"
            @click="handleLogout"
            as="button"
            data-test="logout-button"
        >
            <LogOut class="mr-2 h-4 w-4" />
            {{ t('log_out') }}
        </Link>
    </DropdownMenuItem>
</template>
