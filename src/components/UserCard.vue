<template>
  <q-card class="user-card">
    <!-- Header with Follow Button -->
    <q-card-section class="row items-start q-pb-none">
      <div class="col">
        <!-- Avatar -->
        <q-avatar
          :src="user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id"
          size="64px"
          class="q-mb-md"
        />
      </div>
      <div class="col-auto">
        <!-- Follow Button -->
        <q-btn
          v-if="!isOwnProfile"
          :label="isFollowing ? 'Following' : 'Follow'"
          :color="isFollowing ? 'grey-3' : 'primary'"
          :text-color="isFollowing ? 'dark' : 'white'"
          size="sm"
          @click="toggleFollow"
          :loading="isFollowLoading"
        />
      </div>
    </q-card-section>

    <!-- User Info -->
    <q-card-section class="q-pt-none">
      <div class="text-h6">{{ user.displayName || 'Anonymous' }}</div>
      <div class="text-grey-7">@{{ user.username || user.id.substring(0, 8) }}</div>
      
      <!-- Bio -->
      <p v-if="user.bio" class="text-body2 q-my-md">
        {{ user.bio }}
      </p>

      <!-- Stats -->
      <div class="row q-gutter-md q-my-md">
        <div class="stat-item">
          <div class="text-weight-bold text-primary">{{ user.qweetCount || 0 }}</div>
          <div class="text-caption text-grey-7">Qweets</div>
        </div>
        <div class="stat-item">
          <div class="text-weight-bold text-info">{{ user.followerCount || 0 }}</div>
          <div class="text-caption text-grey-7">Followers</div>
        </div>
        <div class="stat-item">
          <div class="text-weight-bold text-warning">{{ user.followingCount || 0 }}</div>
          <div class="text-caption text-grey-7">Following</div>
        </div>
      </div>

      <!-- Join Date -->
      <div class="text-caption text-grey-7">
        📅 Joined {{ formatDate(user.createdAt) }}
      </div>
    </q-card-section>

    <!-- Actions -->
    <q-card-actions>
      <q-btn
        flat
        dense
        label="View Profile"
        color="primary"
        @click="viewProfile"
        class="full-width"
      />
    </q-card-actions>
  </q-card>
</template>

<script>
import { db, auth } from 'boot/firebase'
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'

export default {
  name: 'UserCard',
  props: {
    user: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      isFollowing: false,
      isFollowLoading: false
    }
  },
  computed: {
    isOwnProfile() {
      return auth.currentUser && auth.currentUser.uid === this.user.id
    }
  },
  mounted() {
    this.checkFollowStatus()
  },
  methods: {
    async checkFollowStatus() {
      if (!auth.currentUser) return

      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid))
        if (userDoc.exists()) {
          const following = userDoc.data().following || []
          this.isFollowing = following.includes(this.user.id)
        }
      } catch (error) {
        console.error('Error checking follow status:', error)
      }
    },

    async toggleFollow() {
      if (!auth.currentUser) {
        this.$q.notify({
          type: 'warning',
          message: 'Please log in to follow users',
          position: 'top'
        })
        return
      }

      this.isFollowLoading = true

      try {
        const currentUserRef = doc(db, 'users', auth.currentUser.uid)
        const targetUserRef = doc(db, 'users', this.user.id)

        if (this.isFollowing) {
          // Unfollow
          await updateDoc(currentUserRef, {
            following: arrayRemove(this.user.id)
          })
          await updateDoc(targetUserRef, {
            followers: arrayRemove(auth.currentUser.uid)
          })
          this.isFollowing = false
          this.$q.notify({
            type: 'info',
            message: `Unfollowed @${this.user.username}`,
            position: 'top'
          })
        } else {
          // Follow
          await updateDoc(currentUserRef, {
            following: arrayUnion(this.user.id)
          })
          await updateDoc(targetUserRef, {
            followers: arrayUnion(auth.currentUser.uid)
          })
          this.isFollowing = true
          this.$q.notify({
            type: 'positive',
            message: `Following @${this.user.username}`,
            position: 'top'
          })
        }

        this.$emit('user-updated')
      } catch (error) {
        console.error('Error toggling follow:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error updating follow status',
          position: 'top'
        })
      } finally {
        this.isFollowLoading = false
      }
    },

    viewProfile() {
      this.$router.push(`/user/${this.user.id}`)
    },

    formatDate(timestamp) {
      if (!timestamp) return 'Unknown'
      const date = new Date(timestamp)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
      })
    }
  }
}
</script>

<style scoped lang="scss">
.user-card {
  transition: all 0.3s ease;
  border: 1px solid $grey-3;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
}

.stat-item {
  text-align: center;
}
</style>
