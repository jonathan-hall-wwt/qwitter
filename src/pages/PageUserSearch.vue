<template>
  <q-page class="q-pa-md">
    <!-- Search Header -->
    <div class="q-mb-lg">
      <q-input
        v-model="searchQuery"
        outlined
        dense
        placeholder="🔍 Search users by name or username..."
        class="search-input"
        @keyup.enter="performSearch"
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
        <template v-slot:append v-if="searchQuery">
          <q-icon
            name="close"
            @click="clearSearch"
            class="cursor-pointer"
          />
        </template>
      </q-input>
    </div>

    <!-- Search Results -->
    <div v-if="hasSearched" class="q-mt-lg">
      <div v-if="searchResults.length === 0" class="text-center q-py-lg">
        <q-icon name="person_search" size="64px" color="grey-5" />
        <p class="text-grey-7 q-mt-md">
          {{ searchQuery ? 'No users found matching your search' : 'Start typing to search for users' }}
        </p>
      </div>

      <div v-else>
        <p class="text-subtitle2 text-grey-7 q-mb-md">
          Found {{ searchResults.length }} user{{ searchResults.length !== 1 ? 's' : '' }}
        </p>
        
        <div class="row q-col-gutter-md">
          <div
            v-for="user in searchResults"
            :key="user.id"
            class="col-12 col-sm-6 col-md-4"
          >
            <user-card :user="user" @user-updated="refreshSearch" />
          </div>
        </div>
      </div>
    </div>

    <!-- Trending Users Section -->
    <div v-else class="q-mt-lg">
      <h6 class="text-h6 q-mb-md">🌟 Trending Users</h6>
      <p class="text-grey-7 q-mb-md">Discover popular users to follow</p>
      
      <div v-if="trendingUsers.length === 0" class="text-center q-py-lg">
        <q-spinner color="primary" size="40px" />
      </div>

      <div v-else class="row q-col-gutter-md">
        <div
          v-for="user in trendingUsers"
          :key="user.id"
          class="col-12 col-sm-6 col-md-4"
        >
          <user-card :user="user" @user-updated="loadTrendingUsers" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
import { db } from 'boot/firebase'
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import UserCard from 'components/UserCard.vue'

export default {
  name: 'PageUserSearch',
  components: {
    UserCard
  },
  data() {
    return {
      searchQuery: '',
      searchResults: [],
      trendingUsers: [],
      hasSearched: false
    }
  },
  mounted() {
    this.loadTrendingUsers()
  },
  methods: {
    async performSearch() {
      if (!this.searchQuery.trim()) {
        this.searchResults = []
        this.hasSearched = false
        return
      }

      try {
        const searchLower = this.searchQuery.toLowerCase()
        
        // Search by username or display name
        const usersRef = collection(db, 'users')
        const q = query(usersRef)
        const snapshot = await getDocs(q)
        
        this.searchResults = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          .filter(user => {
            const username = (user.username || '').toLowerCase()
            const displayName = (user.displayName || '').toLowerCase()
            return username.includes(searchLower) || displayName.includes(searchLower)
          })
          .sort((a, b) => {
            // Prioritize exact matches
            const aUsername = (a.username || '').toLowerCase()
            const bUsername = (b.username || '').toLowerCase()
            if (aUsername === searchLower) return -1
            if (bUsername === searchLower) return 1
            return 0
          })
        
        this.hasSearched = true
      } catch (error) {
        console.error('Error searching users:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error searching users',
          position: 'top'
        })
      }
    },

    async loadTrendingUsers() {
      try {
        const usersRef = collection(db, 'users')
        const q = query(
          usersRef,
          orderBy('followerCount', 'desc'),
          limit(12)
        )
        const snapshot = await getDocs(q)
        
        this.trendingUsers = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
      } catch (error) {
        console.error('Error loading trending users:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error loading trending users',
          position: 'top'
        })
      }
    },

    clearSearch() {
      this.searchQuery = ''
      this.searchResults = []
      this.hasSearched = false
    },

    refreshSearch() {
      if (this.hasSearched) {
        this.performSearch()
      } else {
        this.loadTrendingUsers()
      }
    }
  }
}
</script>

<style scoped lang="scss">
.search-input {
  max-width: 600px;
  margin: 0 auto;
  display: block;
}
</style>
