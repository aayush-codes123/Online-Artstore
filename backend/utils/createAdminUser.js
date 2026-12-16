const bcrypt = require('bcryptjs');
const { getSupabase } = require('../config/supabase');

const createAdminUser = async () => {
  try {
    const supabase = getSupabase();
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const { data: existingAdmin, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('username', adminUsername)
      .eq('role', 'admin')
      .maybeSingle();

    if (checkError) {
      throw checkError;
    }

    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const { error: insertError } = await supabase.from('users').insert({
      full_name: 'Administrator',
      username: adminUsername,
      email: 'admin@artstore.com',
      password: hashedPassword,
      phone_number: '0000000000',
      address: 'Admin Office',
      role: 'admin',
    });

    if (insertError) {
      throw insertError;
    }

    console.log('Admin user created successfully');
    console.log(`Username: ${adminUsername}`);
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  }
};

module.exports = createAdminUser;
