<?php
/**
 * Nothing of the plugin stays behind.
 *
 * @package Humanome_Body
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_option( 'humanome_body_key' );
